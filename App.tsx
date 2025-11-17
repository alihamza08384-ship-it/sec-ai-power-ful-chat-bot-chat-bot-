import React, { useState, useEffect, useCallback } from 'react';
import { AppMode, Message, AspectRatio } from './types';
import { APP_MODES, MODE_CONFIGS } from './constants';
import * as geminiService from './services/geminiService';
import MessageHistory from './components/MessageHistory';
import ChatInput from './components/ChatInput';
import ApiKeySelector from './components/ApiKeySelector';

// Fix: Removed the conflicting global declaration for `window.aistudio` to resolve a TypeScript type error.
// The type is already defined by the execution environment.

const App: React.FC = () => {
    const [mode, setMode] = useState<AppMode>(AppMode.CHAT);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isApiKeySelected, setIsApiKeySelected] = useState(true); // Assume true initially
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [isDeepThinkEnabled, setIsDeepThinkEnabled] = useState(false);

    const checkApiKey = useCallback(async () => {
        if (window.aistudio) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setIsApiKeySelected(hasKey);
        } else {
            // If aistudio is not available, assume we don't need the key check.
            // This is for local development or non-embedded scenarios.
            setIsApiKeySelected(true);
        }
    }, []);

    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);
    
    const handleModeChange = (newMode: AppMode) => {
        setMode(newMode);
        setMessages([]); // Clear messages when changing modes
        geminiService.resetChat();
    }

    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Assume selection is successful to avoid race conditions.
            // The API call failure will handle cases where it wasn't.
            setIsApiKeySelected(true);
        }
    };

    const handleApiError = (error: unknown, aiMessageId: string) => {
        console.error("API Error:", error);
        let errorMessage = "An unknown error occurred.";
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        
        if (typeof error === 'string' && error.includes("Requested entity was not found.")) {
             errorMessage = "API Key not found or invalid. Please select a valid key.";
             setIsApiKeySelected(false); // Reset key state to re-prompt user
        }

        setMessages(prev => prev.map(msg =>
            msg.id === aiMessageId ? { ...msg, text: errorMessage, isLoading: false, isError: true } : msg
        ));
    };

    const handleSubmit = async (prompt: string, file?: { data: string; type: string }) => {
        setIsLoading(true);
        const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: prompt };
        const aiMessageId = (Date.now() + 1).toString();
        const aiMessage: Message = { id: aiMessageId, sender: 'ai', text: '', isLoading: true };

        setMessages(prev => [...prev, userMessage, aiMessage]);

        try {
            let response;
            switch (mode) {
                case AppMode.CHAT:
                    response = await geminiService.generateChatResponse(prompt, isDeepThinkEnabled);
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: response.text, isLoading: false } : msg
                    ));
                    break;
                case AppMode.IMAGE_GEN:
                    const imageUrl = await geminiService.generateImage(prompt, aspectRatio);
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: prompt, imageUrl, isLoading: false } : msg
                    ));
                    break;
                case AppMode.VIDEO_GEN_PROMPT:
                    const videoUrlPrompt = await geminiService.generateVideoFromPrompt(prompt, aspectRatio);
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: `Video generation for: "${prompt}"`, videoUrl: videoUrlPrompt, isLoading: false } : msg
                    ));
                    break;
                case AppMode.VIDEO_GEN_IMAGE:
                    if (!file) throw new Error("Image file is required.");
                    const videoUrlImage = await geminiService.generateVideoFromImage(prompt, file.data, file.type, aspectRatio);
                     setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: `Video generated from your image.`, videoUrl: videoUrlImage, isLoading: false } : msg
                    ));
                    break;
                case AppMode.VIDEO_GEN_LONG:
                    const longVideoUrl = await geminiService.generateLongVideoFromPrompt(prompt, aspectRatio);
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: `~15s video generation for: "${prompt}"`, videoUrl: longVideoUrl, isLoading: false } : msg
                    ));
                    break;
                case AppMode.VIDEO_ANALYZE:
                     if (!file) throw new Error("Video file is required.");
                     response = await geminiService.analyzeVideo(prompt, file.data, file.type);
                     setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: response.text, isLoading: false } : msg
                    ));
                     break;
                case AppMode.AUDIO_TRANSCRIBE:
                    if (!file) throw new Error("Audio file is required.");
                    response = await geminiService.transcribeAudio(file.data, file.type);
                     setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: response.text, isLoading: false } : msg
                    ));
                    break;
                case AppMode.TEXT_TO_SPEECH:
                    const audioData = await geminiService.generateSpeech(prompt);
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMessageId ? { ...msg, text: `Generated audio for: "${prompt}"`, audioData: audioData, isLoading: false } : msg
                    ));
                    break;
            }
        } catch (error) {
            handleApiError(error, aiMessageId);
        } finally {
            setIsLoading(false);
        }
    };

    const needsApiKey = MODE_CONFIGS[mode].needsApiKey;
    
    return (
        <div className="flex h-screen font-sans">
            {needsApiKey && <ApiKeySelector isApiKeySelected={isApiKeySelected} onSelectKey={handleSelectKey} />}
            
            <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
                <div className="p-6">
                    <h1 className="text-xl font-bold">AI Powerhouse</h1>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    {APP_MODES.map(m => (
                        <button
                            key={m}
                            onClick={() => handleModeChange(m)}
                            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                                mode === m ? 'bg-indigo-600 text-white' : 'hover:bg-gray-800 text-gray-300'
                            }`}
                        >
                            {MODE_CONFIGS[m].icon("w-5 h-5 flex-shrink-0")}
                            <span>{m}</span>
                        </button>
                    ))}
                </nav>
            </aside>
            <main className="flex-1 flex flex-col bg-gray-800">
                <div className="flex-1 flex flex-col overflow-hidden">
                    <MessageHistory messages={messages} />
                    <ChatInput
                        mode={mode}
                        onSubmit={handleSubmit}
                        isLoading={isLoading}
                        onAspectRatioChange={setAspectRatio}
                        currentAspectRatio={aspectRatio}
                        onDeepThinkChange={setIsDeepThinkEnabled}
                        isDeepThinkEnabled={isDeepThinkEnabled}
                    />
                </div>
            </main>
        </div>
    );
};

export default App;