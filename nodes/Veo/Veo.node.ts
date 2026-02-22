import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { veoFields } from './VeoDescription';
import {
	BASE_URL,
	buildInstance,
	buildParameters,
	pollOperation,
	downloadVideo,
} from './GenericFunctions';

export class Veo implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Google Veo',
		name: 'veo',
		icon: 'file:veo.svg',
		group: ['transform'],
		version: 1,
		description: 'Generate videos using Google Veo',
		defaults: {
			name: 'Google Veo',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'veoApi',
				required: true,
			},
		],
		properties: veoFields,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;

				if (operation === 'getStatus') {
					const operationName = this.getNodeParameter('operationName', i) as string;
					const response = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'veoApi',
						{ method: 'GET', url: `${BASE_URL}/${operationName}`, json: true },
					);
					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
					continue;
				}

				const model = this.getNodeParameter('model', i) as string;
				const instance = await buildInstance(this, i, operation);
				const parameters = await buildParameters(this, i, operation);

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'veoApi',
					{
						method: 'POST',
						url: `${BASE_URL}/models/${model}:predictLongRunning`,
						body: { instances: [instance], parameters },
						json: true,
					},
				)) as IDataObject;

				const operationName = response.name as string;
				if (!operationName) {
					throw new NodeOperationError(
						this.getNode(),
						'No operation name returned from the API',
						{ itemIndex: i },
					);
				}

				const waitForCompletion = this.getNodeParameter(
					'waitForCompletion',
					i,
					true,
				) as boolean;

				if (!waitForCompletion) {
					returnData.push({ json: response, pairedItem: { item: i } });
					continue;
				}

				const pollingInterval = this.getNodeParameter('pollingInterval', i, 10) as number;
				const maxWaitTime = this.getNodeParameter('maxWaitTime', i, 300) as number;

				const result = await pollOperation(this, operationName, pollingInterval, maxWaitTime, i);

				const responseBody = result.response as IDataObject | undefined;
				const videoResponse = responseBody?.generateVideoResponse as IDataObject | undefined;
				const samples = (videoResponse?.generatedSamples || []) as IDataObject[];

				if (samples.length === 0) {
					returnData.push({ json: result, pairedItem: { item: i } });
					continue;
				}

				for (let j = 0; j < samples.length; j++) {
					const video = (samples[j] as IDataObject).video as IDataObject;
					const videoUri = video.uri as string;

					const videoBuffer = await downloadVideo(this, videoUri);
					const binaryData = await this.helpers.prepareBinaryData(
						videoBuffer,
						`video_${j}.mp4`,
						'video/mp4',
					);

					returnData.push({
						json: { ...result, sampleIndex: j },
						binary: { data: binaryData },
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
