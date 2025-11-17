
export enum AppMode {
  CHAT = 'Chat',
  IMAGE_GEN = 'Image Gen',
  VIDEO_GEN_PROMPT = 'Video Gen (Prompt)',
  VIDEO_GEN_IMAGE = 'Video Gen (Image)',
  VIDEO_GEN_LONG = 'Long Video (15s)',
  VIDEO_ANALYZE = 'Video Analysis',
  AUDIO_TRANSCRIBE = 'Audio Transcription',
  TEXT_TO_SPEECH = 'Text-to-Speech',
}

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  imageUrl?: string;
  videoUrl?: string;
  audioData?: string; // Base64 encoded raw PCM audio data
  isLoading?: boolean;
  isError?: boolean;
}

export interface GroundingSource {
    uri: string;
    title: string;
}