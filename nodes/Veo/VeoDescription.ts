import type { INodeProperties } from 'n8n-workflow';

const operationField: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	default: 'generate',
	options: [
		{
			name: 'Generate Video',
			value: 'generate',
			description: 'Generate a video from text and/or images',
			action: 'Generate a video',
		},
		{
			name: 'Extend Video',
			value: 'extend',
			description: 'Extend a previously generated Veo video',
			action: 'Extend a video',
		},
		{
			name: 'Get Operation Status',
			value: 'getStatus',
			description: 'Check the status of a video generation operation',
			action: 'Get operation status',
		},
	],
};

const modelField: INodeProperties = {
	displayName: 'Model',
	name: 'model',
	type: 'options',
	default: 'veo-3.1-generate-preview',
	displayOptions: {
		show: {
			operation: ['generate', 'extend'],
		},
	},
	options: [
		{ name: 'Veo 3.1 (Preview)', value: 'veo-3.1-generate-preview' },
		{ name: 'Veo 3.1 Fast (Preview)', value: 'veo-3.1-fast-generate-preview' },
		{ name: 'Veo 3.1 (Production)', value: 'veo-3.1-generate-001' },
		{ name: 'Veo 3.1 Fast (Production)', value: 'veo-3.1-fast-generate-001' },
		{ name: 'Veo 3.0 (Preview)', value: 'veo-3.0-generate-preview' },
		{ name: 'Veo 3.0 Fast (Preview)', value: 'veo-3.0-fast-generate-preview' },
		{ name: 'Veo 3.0 (Production)', value: 'veo-3.0-generate-001' },
		{ name: 'Veo 3.0 Fast (Production)', value: 'veo-3.0-fast-generate-001' },
		{ name: 'Veo 2.0 (Production)', value: 'veo-2.0-generate-001' },
		{ name: 'Veo 2.0 (Preview)', value: 'veo-2.0-generate-preview' },
	],
	description: 'The Veo model to use for video generation',
};

const promptField: INodeProperties = {
	displayName: 'Prompt',
	name: 'prompt',
	type: 'string',
	typeOptions: { rows: 4 },
	default: '',
	displayOptions: {
		show: {
			operation: ['generate', 'extend'],
		},
	},
	placeholder: 'e.g. A cinematic shot of a golden retriever running on a beach at sunset',
	description:
		'Text prompt describing the video to generate. Required for text-to-video, optional when an input image or video is provided.',
};

// ── Input Image (Generate) ───────────────────────────────────────────

const inputImageSourceField: INodeProperties = {
	displayName: 'Input Image',
	name: 'inputImageSource',
	type: 'options',
	default: 'none',
	displayOptions: {
		show: {
			operation: ['generate'],
		},
	},
	options: [
		{ name: 'None', value: 'none' },
		{ name: 'Binary Data', value: 'binaryData' },
		{ name: 'URL', value: 'url' },
	],
	description: 'Provide a starting image for image-to-video generation',
};

const inputImageBinaryPropertyField: INodeProperties = {
	displayName: 'Input Image Binary Property',
	name: 'inputImageBinaryProperty',
	type: 'string',
	default: 'data',
	displayOptions: {
		show: {
			operation: ['generate'],
			inputImageSource: ['binaryData'],
		},
	},
	description: 'Name of the binary property containing the input image',
};

const inputImageUrlField: INodeProperties = {
	displayName: 'Input Image URL',
	name: 'inputImageUrl',
	type: 'string',
	default: '',
	displayOptions: {
		show: {
			operation: ['generate'],
			inputImageSource: ['url'],
		},
	},
	placeholder: 'https://example.com/image.jpg',
	description: 'URL of the input image to use as the first frame',
};

// ── Last Frame (Generate) ────────────────────────────────────────────

const lastFrameSourceField: INodeProperties = {
	displayName: 'Last Frame',
	name: 'lastFrameSource',
	type: 'options',
	default: 'none',
	displayOptions: {
		show: {
			operation: ['generate'],
		},
	},
	options: [
		{ name: 'None', value: 'none' },
		{ name: 'Binary Data', value: 'binaryData' },
		{ name: 'URL', value: 'url' },
	],
	description: 'Provide a last frame image to control where the video ends',
};

const lastFrameBinaryPropertyField: INodeProperties = {
	displayName: 'Last Frame Binary Property',
	name: 'lastFrameBinaryProperty',
	type: 'string',
	default: 'data',
	displayOptions: {
		show: {
			operation: ['generate'],
			lastFrameSource: ['binaryData'],
		},
	},
	description: 'Name of the binary property containing the last frame image',
};

const lastFrameUrlField: INodeProperties = {
	displayName: 'Last Frame URL',
	name: 'lastFrameUrl',
	type: 'string',
	default: '',
	displayOptions: {
		show: {
			operation: ['generate'],
			lastFrameSource: ['url'],
		},
	},
	placeholder: 'https://example.com/last-frame.jpg',
	description: 'URL of the last frame image',
};

// ── Input Video (Extend) ────────────────────────────────────────────

const inputVideoSourceField: INodeProperties = {
	displayName: 'Input Video Source',
	name: 'inputVideoSource',
	type: 'options',
	default: 'binaryData',
	displayOptions: {
		show: {
			operation: ['extend'],
		},
	},
	options: [
		{ name: 'Binary Data', value: 'binaryData' },
		{ name: 'URL', value: 'url' },
	],
	description: 'Source of the previously generated Veo video to extend',
};

const inputVideoBinaryPropertyField: INodeProperties = {
	displayName: 'Input Video Binary Property',
	name: 'inputVideoBinaryProperty',
	type: 'string',
	default: 'data',
	displayOptions: {
		show: {
			operation: ['extend'],
			inputVideoSource: ['binaryData'],
		},
	},
	description: 'Name of the binary property containing the input video',
};

const inputVideoUrlField: INodeProperties = {
	displayName: 'Input Video URL',
	name: 'inputVideoUrl',
	type: 'string',
	default: '',
	displayOptions: {
		show: {
			operation: ['extend'],
			inputVideoSource: ['url'],
		},
	},
	placeholder: 'https://example.com/video.mp4',
	description: 'URL of the video to extend',
};

// ── Reference Images (Generate) ─────────────────────────────────────

const referenceImagesField: INodeProperties = {
	displayName: 'Reference Images',
	name: 'referenceImages',
	type: 'fixedCollection',
	typeOptions: {
		multipleValues: true,
	},
	default: {},
	displayOptions: {
		show: {
			operation: ['generate'],
		},
	},
	placeholder: 'Add Reference Image',
	description: 'Up to 3 asset images or 1 style image to guide video generation',
	options: [
		{
			displayName: 'Reference Image',
			name: 'referenceImage',
			values: [
				{
					displayName: 'Source',
					name: 'source',
					type: 'options',
					default: 'binaryData',
					options: [
						{ name: 'Binary Data', value: 'binaryData' },
						{ name: 'URL', value: 'url' },
					],
				},
				{
					displayName: 'Binary Property',
					name: 'binaryProperty',
					type: 'string',
					default: 'data',
					description:
						'Name of the binary property containing the reference image (when Source is Binary Data)',
				},
				{
					displayName: 'URL',
					name: 'url',
					type: 'string',
					default: '',
					placeholder: 'https://example.com/reference.jpg',
					description: 'URL of the reference image (when Source is URL)',
				},
				{
					displayName: 'Reference Type',
					name: 'referenceType',
					type: 'options',
					default: 'asset',
					options: [
						{
							name: 'Asset',
							value: 'asset',
							description: 'Use as subject matter (person, character, product)',
						},
						{
							name: 'Style',
							value: 'style',
							description: 'Apply artistic style from this image',
						},
					],
				},
			],
		},
	],
};

// ── Get Operation Status ─────────────────────────────────────────────

const operationNameField: INodeProperties = {
	displayName: 'Operation Name',
	name: 'operationName',
	type: 'string',
	required: true,
	default: '',
	displayOptions: {
		show: {
			operation: ['getStatus'],
		},
	},
	placeholder: 'models/veo-3.1-generate-preview/operations/abc123',
	description: 'The operation name returned from a previous generate or extend request',
};

// ── Options (Generate / Extend) ──────────────────────────────────────

const optionsField: INodeProperties = {
	displayName: 'Options',
	name: 'options',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: {
		show: {
			operation: ['generate', 'extend'],
		},
	},
	options: [
		{
			displayName: 'Aspect Ratio',
			name: 'aspectRatio',
			type: 'options',
			default: '16:9',
			options: [
				{ name: 'Landscape (16:9)', value: '16:9' },
				{ name: 'Portrait (9:16)', value: '9:16' },
			],
			description: 'Aspect ratio of the generated video',
		},
		{
			displayName: 'Compression Quality',
			name: 'compressionQuality',
			type: 'options',
			default: 'optimized',
			options: [
				{ name: 'Optimized', value: 'optimized' },
				{ name: 'Lossless', value: 'lossless' },
			],
			description: 'Compression quality of the generated video',
		},
		{
			displayName: 'Duration (Seconds)',
			name: 'durationSeconds',
			type: 'number',
			default: 8,
			typeOptions: { minValue: 4, maxValue: 8 },
			description: 'Length of the generated video (Veo 3: 4, 6, or 8; Veo 2: 5-8)',
		},
		{
			displayName: 'Enhance Prompt',
			name: 'enhancePrompt',
			type: 'boolean',
			default: true,
			description: 'Whether to use Gemini to enhance the prompt (Veo 2 models only)',
		},
		{
			displayName: 'Generate Audio',
			name: 'generateAudio',
			type: 'boolean',
			default: true,
			description: 'Whether to generate audio for the video (Veo 3 models)',
		},
		{
			displayName: 'Negative Prompt',
			name: 'negativePrompt',
			type: 'string',
			default: '',
			placeholder: 'e.g. blurry, low quality, distorted',
			description: 'Things to discourage the model from generating',
		},
		{
			displayName: 'Person Generation',
			name: 'personGeneration',
			type: 'options',
			default: 'allow_adult',
			options: [
				{ name: 'Allow Adults Only', value: 'allow_adult' },
				{ name: "Don't Allow", value: 'dont_allow' },
				{ name: 'Allow All', value: 'allow_all' },
			],
			description: 'Controls whether people or face generation is allowed',
		},
		{
			displayName: 'Resize Mode',
			name: 'resizeMode',
			type: 'options',
			default: 'pad',
			options: [
				{ name: 'Pad', value: 'pad' },
				{ name: 'Crop', value: 'crop' },
			],
			description: 'How to resize for image-to-video (Veo 3 models only)',
		},
		{
			displayName: 'Resolution',
			name: 'resolution',
			type: 'options',
			default: '720p',
			options: [
				{ name: '720p', value: '720p' },
				{ name: '1080p', value: '1080p' },
				{ name: '4K', value: '4k' },
			],
			description: 'Resolution of the generated video (Veo 3 models only; 4K for Veo 3.1 Preview)',
		},
		{
			displayName: 'Sample Count',
			name: 'sampleCount',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 4 },
			description: 'Number of video samples to generate (1-4)',
		},
		{
			displayName: 'Seed',
			name: 'seed',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 4294967295 },
			description: 'Seed for deterministic generation (0-4,294,967,295)',
		},
	],
};

// ── Wait / Polling (Generate / Extend) ───────────────────────────────

const waitForCompletionField: INodeProperties = {
	displayName: 'Wait for Completion',
	name: 'waitForCompletion',
	type: 'boolean',
	default: true,
	displayOptions: {
		show: {
			operation: ['generate', 'extend'],
		},
	},
	description:
		'Whether to wait for video generation to complete and return the video as binary output',
};

const pollingIntervalField: INodeProperties = {
	displayName: 'Polling Interval (Seconds)',
	name: 'pollingInterval',
	type: 'number',
	default: 10,
	typeOptions: { minValue: 5 },
	displayOptions: {
		show: {
			operation: ['generate', 'extend'],
			waitForCompletion: [true],
		},
	},
	description: 'How often to check if the video generation is complete',
};

const maxWaitTimeField: INodeProperties = {
	displayName: 'Max Wait Time (Seconds)',
	name: 'maxWaitTime',
	type: 'number',
	default: 300,
	typeOptions: { minValue: 30 },
	displayOptions: {
		show: {
			operation: ['generate', 'extend'],
			waitForCompletion: [true],
		},
	},
	description: 'Maximum time to wait for video generation before timing out',
};

// ── Export ────────────────────────────────────────────────────────────

export const veoFields: INodeProperties[] = [
	operationField,
	modelField,
	promptField,
	inputImageSourceField,
	inputImageBinaryPropertyField,
	inputImageUrlField,
	lastFrameSourceField,
	lastFrameBinaryPropertyField,
	lastFrameUrlField,
	inputVideoSourceField,
	inputVideoBinaryPropertyField,
	inputVideoUrlField,
	referenceImagesField,
	operationNameField,
	optionsField,
	waitForCompletionField,
	pollingIntervalField,
	maxWaitTimeField,
];
