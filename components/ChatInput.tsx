
import React, { useState, useRef } from 'react';
import { AppMode, AspectRatio } from '../types';
import { MODE_CONFIGS, IMAGE_ASPECT_RATIOS, VIDEO_ASPECT_RATIOS } from '../constants';
import { fileToBase64 } from '../utils/fileUtils';

interface ChatInputProps {
  mode: AppMode;
  onSubmit: (prompt: string, file?: { data: string; type: string }) => void;
  isLoading: boolean;
  onAspectRatioChange: (aspectRatio: AspectRatio) => void;
  currentAspectRatio: AspectRatio;
  onDeepThinkChange: (enabled: boolean) => void;
  isDeepThinkEnabled: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ mode, onSubmit, isLoading, onAspectRatioChange, currentAspectRatio, onDeepThinkChange, isDeepThinkEnabled }) => {
  const [prompt, setPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const config = MODE_CONFIGS[mode];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || (!prompt && !file)) return;
    
    if (file) {
      const base64 = await fileToBase64(file);
      onSubmit(prompt, { data: base64, type: file.type });
    } else {
      onSubmit(prompt);
    }
    setPrompt('');
    setFile(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };
  
  const handleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const base64 = await fileToBase64(audioBlob);
        onSubmit("Transcribe this audio", { data: base64, type: audioBlob.type });
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    }
  };

  const renderAspectRatioSelector = (ratios: AspectRatio[]) => (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-400">Aspect Ratio:</span>
      <select
        value={currentAspectRatio}
        onChange={(e) => onAspectRatioChange(e.target.value as AspectRatio)}
        className="bg-gray-700 border border-gray-600 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        {ratios.map(ratio => <option key={ratio} value={ratio}>{ratio}</option>)}
      </select>
    </div>
  );

  return (
    <div className="bg-gray-800 p-4 border-t border-gray-700">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start space-x-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                }
            }}
            placeholder={config.placeholder}
            className="flex-1 bg-gray-700 rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={2}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || (!prompt.trim() && !file)}
            className="bg-indigo-600 rounded-lg p-3 h-full text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
          >
            {isLoading ? (
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            )}
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {config.accepts && (
              <>
                <input type="file" accept={config.accepts} onChange={handleFileChange} ref={fileInputRef} className="hidden" id="file-upload" />
                <label htmlFor="file-upload" className="cursor-pointer text-gray-400 hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3.375 3.375 0 1 1 18.375 12.739Z" /></svg>
                </label>
                {file && <span className="text-sm text-gray-400 truncate max-w-xs">{file.name}</span>}
              </>
            )}
            {mode === AppMode.AUDIO_TRANSCRIBE && (
              <button type="button" onClick={handleRecord} className={`p-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-700'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 5.25v-1.5m-6 1.5V6" /><path d="M12 6a3 3 0 0 0-3 3v.75a3 3 0 0 0 3 3h.008a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-.008Z" /></svg>
              </button>
            )}
            {mode === AppMode.IMAGE_GEN && renderAspectRatioSelector(IMAGE_ASPECT_RATIOS)}
            {(mode === AppMode.VIDEO_GEN_PROMPT || mode === AppMode.VIDEO_GEN_IMAGE || mode === AppMode.VIDEO_GEN_LONG) && renderAspectRatioSelector(VIDEO_ASPECT_RATIOS)}
          </div>
          {mode === AppMode.CHAT && (
                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isDeepThinkEnabled}
                        onChange={(e) => onDeepThinkChange(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-300">Deep Think</span>
                </label>
          )}
        </div>
      </form>
    </div>
  );
};

export default ChatInput;