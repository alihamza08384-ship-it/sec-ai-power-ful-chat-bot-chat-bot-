
import { GoogleGenAI, Modality, GenerateContentResponse, Chat } from "@google/genai";
import { AspectRatio } from "../types";

// Veo requires creating a new instance per call to use the latest key.
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

let chatInstance: Chat | null = null;

export const generateChatResponse = async (promptText: string, useDeepThink: boolean): Promise<GenerateContentResponse> => {
    const ai = getAiClient();
    if (useDeepThink) {
        // Use one-off call for deep think mode
        return ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            config: {
                thinkingConfig: { thinkingBudget: 32768 },
            }
        });
    } else {
        // Use chat instance for fast responses to maintain history
        if (!chatInstance) {
            chatInstance = ai.chats.create({
                model: 'gemini-2.5-flash-lite',
            });
        }
        return chatInstance.sendMessage({ message: promptText });
    }
};

export const resetChat = () => {
    chatInstance = null;
};

export const generateImage = async (promptText: string, ratio: AspectRatio): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: promptText,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: ratio,
        },
    });
    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
};

const pollVideoOperation = async (operation: any): Promise<any> => {
    const ai = getAiClient();
    let currentOperation = operation;
    while (!currentOperation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        currentOperation = await ai.operations.getVideosOperation({ operation: currentOperation });
    }
    return currentOperation;
};

const getVideoUrl = async (operationResponse: any): Promise<string> => {
    if (!operationResponse.response?.generatedVideos?.[0]?.video?.uri) {
        throw new Error("Video generation failed or returned no URI.");
    }
    const downloadLink = operationResponse.response.generatedVideos[0].video.uri;
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
};

export const generateVideoFromPrompt = async (promptText: string, ratio: AspectRatio): Promise<string> => {
    const ai = getAiClient();
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: promptText,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: ratio,
        }
    });
    const finishedOperation = await pollVideoOperation(operation);
    return getVideoUrl(finishedOperation);
};

export const generateVideoFromImage = async (promptText: string | null, imageData: string, imageType: string, ratio: AspectRatio): Promise<string> => {
    const ai = getAiClient();
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: promptText || "Animate this image.",
        image: {
            imageBytes: imageData,
            mimeType: imageType,
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: ratio,
        }
    });
    const finishedOperation = await pollVideoOperation(operation);
    return getVideoUrl(finishedOperation);
};

export const generateLongVideoFromPrompt = async (promptText: string, ratio: AspectRatio): Promise<string> => {
    const ai = getAiClient();

    // Step 1: Initial video generation (must be 720p to be extendable)
    const initialOperation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: promptText,
        config: {
            numberOfVideos: 1,
            resolution: '720p', // Required for extension
            aspectRatio: ratio,
        }
    });
    const finishedInitialOperation = await pollVideoOperation(initialOperation);
    const initialVideo = finishedInitialOperation.response?.generatedVideos?.[0]?.video;

    if (!initialVideo) {
        throw new Error("Initial video segment generation failed.");
    }

    // Step 2: First extension (+7s)
    const firstExtensionOperation = await ai.models.generateVideos({
        model: 'veo-3.1-generate-preview', // Required for extension
        prompt: promptText, // Re-using prompt for context
        video: initialVideo,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: ratio,
        }
    });
    const finishedFirstExtension = await pollVideoOperation(firstExtensionOperation);
    const firstExtendedVideo = finishedFirstExtension.response?.generatedVideos?.[0]?.video;

    if (!firstExtendedVideo) {
        throw new Error("First video extension failed.");
    }
    
    // Step 3: Second extension (+7s)
    const secondExtensionOperation = await ai.models.generateVideos({
        model: 'veo-3.1-generate-preview',
        prompt: promptText,
        video: firstExtendedVideo,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: ratio,
        }
    });
    const finishedSecondExtension = await pollVideoOperation(secondExtensionOperation);

    return getVideoUrl(finishedSecondExtension);
};


export const analyzeVideo = async (promptText: string, videoData: string, videoType: string): Promise<GenerateContentResponse> => {
    const ai = getAiClient();
    return ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: {
            parts: [
                { inlineData: { data: videoData, mimeType: videoType } },
                { text: promptText }
            ]
        },
    });
};

export const transcribeAudio = async (audioData: string, audioType: string): Promise<GenerateContentResponse> => {
    const ai = getAiClient();
    return ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { inlineData: { data: audioData, mimeType: audioType } },
                { text: 'Transcribe the following audio recording. Provide only the text of the transcription and nothing else.' }
            ]
        },
    });
};

export const generateSpeech = async (textToSpeak: string): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: textToSpeak }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error('Failed to generate audio data.');
    }
    return base64Audio;
};