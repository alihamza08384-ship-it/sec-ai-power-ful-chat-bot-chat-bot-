import React, { useEffect, useRef } from 'react';
import { Message as MessageType } from '../types';
import { playAudio, downloadAudio } from '../utils/audioUtils';

const Message: React.FC<{ message: MessageType }> = ({ message }) => {
    const isUser = message.sender === 'user';

    const getAudioFilename = () => {
        // Create a filename from the prompt text, e.g., "Generated audio for: "Hello world"" -> "Hello_world.wav"
        const matches = message.text.match(/"([^"]*)"/);
        const text = matches ? matches[1] : 'audio';
        return `${text.slice(0, 30).replace(/\s+/g, '_')}.wav`;
    };

    return (
        <div className={`flex items-start gap-4 ${isUser ? 'justify-end' : ''}`}>
            {!isUser && (
                <div className="w-8 h-8 rounded-full bg-indigo-500 flex-shrink-0 flex items-center justify-center font-bold text-sm">
                   AI
                </div>
            )}
            <div className={`max-w-xl rounded-lg p-4 ${isUser ? 'bg-indigo-600' : 'bg-gray-700'}`}>
                {message.isLoading ? (
                    <div className="space-y-2 animate-pulse">
                        <div className="h-4 bg-gray-600 rounded w-5/6"></div>
                        <div className="h-4 bg-gray-600 rounded w-3/4"></div>
                    </div>
                ) : message.isError ? (
                    <div className="text-red-400">
                        <p className="font-bold">Error</p>
                        <p className="whitespace-pre-wrap">{message.text}</p>
                    </div>
                ) : (
                    <>
                        <p className="whitespace-pre-wrap">{message.text}</p>
                        {message.imageUrl && <img src={message.imageUrl} alt="Generated" className="mt-2 rounded-lg" />}
                        {message.videoUrl && <video src={message.videoUrl} controls className="mt-2 rounded-lg w-full" />}
                        {message.audioData && (
                            <div className="mt-2 flex items-center space-x-2">
                                <button 
                                    onClick={() => playAudio(message.audioData!)}
                                    className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors"
                                    aria-label="Play generated audio"
                                >
                                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.647c1.295.742 1.295 2.545 0 3.286L7.279 20.99c-1.25.713-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" /></svg>
                                   <span>Play</span>
                                </button>
                                <button
                                    onClick={() => downloadAudio(message.audioData!, getAudioFilename())}
                                    className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors"
                                    aria-label="Download generated audio as WAV file"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" /></svg>
                                    <span>Download</span>
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
             {isUser && (
                <div className="w-8 h-8 rounded-full bg-gray-600 flex-shrink-0 flex items-center justify-center font-bold text-sm">
                   U
                </div>
            )}
        </div>
    );
};


const MessageHistory: React.FC<{ messages: MessageType[] }> = ({ messages }) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);
    
    return (
        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            {messages.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                    <div className="w-24 h-24 mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="0.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" /></svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-400">Gemini AI Powerhouse</h2>
                    <p>Select a mode from the sidebar and start creating.</p>
                </div>
            ) : (
                messages.map(msg => <Message key={msg.id} message={msg} />)
            )}
            <div ref={endOfMessagesRef} />
        </div>
    );
};

export default MessageHistory;