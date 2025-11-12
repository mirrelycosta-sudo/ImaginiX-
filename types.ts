import { LiveClientMessage, LiveServerMessage } from '@google/genai';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ImageDataPart {
  inlineData: {
    data: string; // base64 encoded string
    mimeType: string;
  };
}

export interface UploadedFile {
  file: File;
  previewUrl: string;
  base64Data: string;
  mimeType: string;
}

// Live API types
export interface AudioInputProcessor {
  start: () => Promise<void>;
  stop: () => void;
  getAudioContext: () => AudioContext;
}

export interface LiveSessionCallbacks {
  onopen: () => void;
  onmessage: (message: LiveServerMessage) => Promise<void>;
  onerror: (e: ErrorEvent) => void;
  onclose: (e: CloseEvent) => void;
}

export interface LiveSessionController {
  sendRealtimeInput: (input: LiveClientMessage) => void;
  sendToolResponse: (toolResponse: LiveClientMessage) => void;
  close: () => void;
}