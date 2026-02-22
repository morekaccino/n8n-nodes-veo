import type { IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

export const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

interface MediaData {
	base64: string;
	mimeType: string;
}

function inferMimeType(urlString: string): string {
	try {
		const ext = new URL(urlString).pathname.split('.').pop()?.toLowerCase() || '';
		const map: Record<string, string> = {
			jpg: 'image/jpeg',
			jpeg: 'image/jpeg',
			png: 'image/png',
			webp: 'image/webp',
			mp4: 'video/mp4',
			mov: 'video/quicktime',
			avi: 'video/x-msvideo',
			mpeg: 'video/mpeg',
			mpg: 'video/mpeg',
			flv: 'video/x-flv',
			wmv: 'video/x-ms-wmv',
		};
		return map[ext] || 'application/octet-stream';
	} catch {
		return 'application/octet-stream';
	}
}

export async function resolveMediaInput(
	context: IExecuteFunctions,
	itemIndex: number,
	source: string,
	binaryProperty: string,
	url: string,
): Promise<MediaData> {
	if (source === 'binaryData') {
		const binaryData = context.getInputData()[itemIndex].binary?.[binaryProperty];
		if (!binaryData) {
			throw new NodeOperationError(
				context.getNode(),
				`No binary data found in property "${binaryProperty}"`,
				{ itemIndex },
			);
		}
		const buffer = await context.helpers.getBinaryDataBuffer(itemIndex, binaryProperty);
		return { base64: buffer.toString('base64'), mimeType: binaryData.mimeType };
	}

	const response = await context.helpers.httpRequest({
		method: 'GET',
		url,
		encoding: 'arraybuffer',
	});
	return {
		base64: Buffer.from(response as ArrayBuffer).toString('base64'),
		mimeType: inferMimeType(url),
	};
}

export async function buildInstance(
	context: IExecuteFunctions,
	itemIndex: number,
	operation: string,
): Promise<IDataObject> {
	const instance: IDataObject = {};

	if (operation === 'generate') {
		const prompt = context.getNodeParameter('prompt', itemIndex, '') as string;
		if (prompt) instance.prompt = prompt;

		const imageSource = context.getNodeParameter(
			'inputImageSource',
			itemIndex,
			'none',
		) as string;
		if (imageSource !== 'none') {
			const media = await resolveMediaInput(
				context,
				itemIndex,
				imageSource,
				context.getNodeParameter('inputImageBinaryProperty', itemIndex, 'data') as string,
				context.getNodeParameter('inputImageUrl', itemIndex, '') as string,
			);
			instance.image = { bytesBase64Encoded: media.base64, mimeType: media.mimeType };
		}

		const lastFrameSource = context.getNodeParameter(
			'lastFrameSource',
			itemIndex,
			'none',
		) as string;
		if (lastFrameSource !== 'none') {
			const media = await resolveMediaInput(
				context,
				itemIndex,
				lastFrameSource,
				context.getNodeParameter('lastFrameBinaryProperty', itemIndex, 'data') as string,
				context.getNodeParameter('lastFrameUrl', itemIndex, '') as string,
			);
			instance.lastFrame = { bytesBase64Encoded: media.base64, mimeType: media.mimeType };
		}

		if (!instance.prompt && !instance.image) {
			throw new NodeOperationError(
				context.getNode(),
				'A prompt is required when no input image is provided',
				{ itemIndex },
			);
		}
	} else if (operation === 'extend') {
		const prompt = context.getNodeParameter('prompt', itemIndex, '') as string;
		if (prompt) instance.prompt = prompt;

		const videoSource = context.getNodeParameter('inputVideoSource', itemIndex) as string;
		const media = await resolveMediaInput(
			context,
			itemIndex,
			videoSource,
			context.getNodeParameter('inputVideoBinaryProperty', itemIndex, 'data') as string,
			context.getNodeParameter('inputVideoUrl', itemIndex, '') as string,
		);
		instance.video = { bytesBase64Encoded: media.base64, mimeType: media.mimeType };
	}

	return instance;
}

export async function buildParameters(
	context: IExecuteFunctions,
	itemIndex: number,
	operation: string,
): Promise<IDataObject> {
	const params: IDataObject = {};
	const options = context.getNodeParameter('options', itemIndex, {}) as IDataObject;

	if (options.aspectRatio) params.aspectRatio = options.aspectRatio;
	if (options.resolution) params.resolution = options.resolution;
	if (options.durationSeconds !== undefined) params.durationSeconds = options.durationSeconds;
	if (options.generateAudio !== undefined) params.generateAudio = options.generateAudio;
	if (options.negativePrompt) params.negativePrompt = options.negativePrompt;
	if (options.personGeneration) params.personGeneration = options.personGeneration;
	if (options.sampleCount !== undefined) params.sampleCount = options.sampleCount;
	if (options.seed !== undefined) params.seed = options.seed;
	if (options.enhancePrompt !== undefined) params.enhancePrompt = options.enhancePrompt;
	if (options.compressionQuality) params.compressionQuality = options.compressionQuality;
	if (options.resizeMode) params.resizeMode = options.resizeMode;

	if (operation === 'generate') {
		const refData = context.getNodeParameter('referenceImages', itemIndex, {}) as IDataObject;
		const refImages = (refData.referenceImage || []) as IDataObject[];

		if (refImages.length > 0) {
			const resolved: IDataObject[] = [];
			for (const ref of refImages) {
				const media = await resolveMediaInput(
					context,
					itemIndex,
					ref.source as string,
					(ref.binaryProperty as string) || 'data',
					(ref.url as string) || '',
				);
				resolved.push({
					image: { inlineData: { mimeType: media.mimeType, data: media.base64 } },
					referenceType: ref.referenceType as string,
				});
			}
			params.referenceImages = resolved;
		}
	}

	return params;
}

export async function pollOperation(
	context: IExecuteFunctions,
	operationName: string,
	intervalSeconds: number,
	maxWaitSeconds: number,
	itemIndex: number,
): Promise<IDataObject> {
	const startTime = Date.now();
	const maxWaitMs = maxWaitSeconds * 1000;
	const intervalMs = intervalSeconds * 1000;

	while (Date.now() - startTime < maxWaitMs) {
		const response = (await context.helpers.httpRequestWithAuthentication.call(
			context,
			'veoApi',
			{ method: 'GET', url: `${BASE_URL}/${operationName}`, json: true },
		)) as IDataObject;

		if (response.done) {
			if (response.error) {
				const err = response.error as IDataObject;
				throw new NodeOperationError(
					context.getNode(),
					`Video generation failed: ${(err.message as string) || JSON.stringify(err)}`,
					{ itemIndex },
				);
			}
			return response;
		}

		await new Promise((resolve) => setTimeout(resolve, intervalMs));
	}

	throw new NodeOperationError(
		context.getNode(),
		`Operation timed out after ${maxWaitSeconds}s. Operation: ${operationName}`,
		{ itemIndex },
	);
}

export async function downloadVideo(
	context: IExecuteFunctions,
	videoUri: string,
): Promise<Buffer> {
	const response = await context.helpers.httpRequestWithAuthentication.call(context, 'veoApi', {
		method: 'GET',
		url: videoUri,
		encoding: 'arraybuffer',
	});
	return Buffer.from(response as ArrayBuffer);
}
