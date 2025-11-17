import React from 'react';
import { AppMode, AspectRatio } from './types';

export const APP_MODES = Object.values(AppMode);

export const IMAGE_ASPECT_RATIOS: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];
export const VIDEO_ASPECT_RATIOS: AspectRatio[] = ['16:9', '9:16'];

export interface ModeConfig {
  placeholder: string;
  accepts: string;
  needsApiKey?: boolean;
  // Fix: Qualify JSX.Element with React to ensure the JSX namespace is found.
  icon: (className: string) => React.JSX.Element;
}

// FIX: Replaced JSX with React.createElement to be compatible with .ts files.
export const MODE_CONFIGS: Record<AppMode, ModeConfig> = {
  [AppMode.CHAT]: { 
    placeholder: 'Ask me anything...', 
    accepts: '',
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" }))
  },
  [AppMode.IMAGE_GEN]: { 
    placeholder: 'Describe an image to generate...', 
    accepts: '',
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" }))
  },
  [AppMode.VIDEO_GEN_PROMPT]: { 
    placeholder: 'Describe a video to generate...', 
    accepts: '', 
    needsApiKey: true,
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" }),
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M15.91 11.672a.375.375 0 0 1 0 .656l-5.603 3.113a.375.375 0 0 1-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112Z" }))
  },
  [AppMode.VIDEO_GEN_IMAGE]: { 
    placeholder: 'Optionally add a prompt to animate your image...', 
    accepts: 'image/*', 
    needsApiKey: true,
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" }))
  },
  [AppMode.VIDEO_GEN_LONG]: { 
    placeholder: 'Describe a ~15 second video to generate... (Note: may take several minutes)', 
    accepts: '', 
    needsApiKey: true,
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" }),
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M15.91 11.672a.375.375 0 0 1 0 .656l-5.603 3.113a.375.375 0 0 1-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112ZM9.71 8.887c0-.286.307-.466.557-.327l5.603 3.112a.375.375 0 0 1 0 .656l-5.603 3.113a.375.375 0 0 1-.557-.328V8.887Z" }))
  },
  [AppMode.VIDEO_ANALYZE]: { 
    placeholder: 'What do you want to know about this video?', 
    accepts: 'video/*',
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "m15.75 15.75-2.489-2.489m0 0a3.375 3.375 0 1 0-4.773-4.773 3.375 3.375 0 0 0 4.774 4.774ZM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" }))
  },
  [AppMode.AUDIO_TRANSCRIBE]: { 
    placeholder: 'Upload an audio file or use the microphone...', 
    accepts: 'audio/*',
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 5.25v-1.5m-6 1.5v-7.5m3-3H9M7.5 12H5m14 0h-2.5m-7.5 0a3 3 0 0 1-3-3V8.25a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v.75a3 3 0 0 1-3 3z" }))
  },
  [AppMode.TEXT_TO_SPEECH]: { 
    placeholder: 'Enter text to convert to speech...', 
    accepts: '',
    icon: (className: string) => React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className },
      React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" }))
  },
};