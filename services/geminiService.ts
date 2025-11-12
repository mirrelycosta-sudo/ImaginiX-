import { GoogleGenAI, GenerateContentResponse, Modality, Type, FunctionDeclaration, GenerateContentParameters } from '@google/genai';
import { ChatMessage, LiveSessionCallbacks, LiveSessionController } from '../types';

// Utility functions for audio encoding/decoding (required for Live API)
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const getAIInstance = () => {
  // Ensure API_KEY is available and create a new instance for each call or as needed
  // to pick up the latest API key from the context (especially for Veo).
  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateText = async (modelName: string, prompt: string, systemInstruction?: string): Promise<string> => {
  try {
    const ai = getAIInstance();
    const config: GenerateContentParameters['config'] = {
      // For flash models, if maxOutputTokens is set, thinkingBudget should also be set.
      // Default to not setting either, letting the model decide.
    };
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: config,
    });
    return response.text;
  } catch (error) {
    console.error('Error generating text:', error);
    throw error;
  }
};

export const generateImage = async (
  prompt: string,
  numberOfImages: number = 1,
  aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9' = '1:1'
): Promise<string[]> => {
  try {
    const ai = getAIInstance();
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: numberOfImages,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio,
      },
    });

    return response.generatedImages.map((img) => `data:image/jpeg;base64,${img.image.imageBytes}`);
  } catch (error) {
    console.error('Error generating image:', error);
    throw error;
  }
};

export const editImage = async (
  prompt: string,
  base64ImageData: string,
  mimeType: string,
): Promise<string[]> => {
  try {
    const ai = getAIInstance();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const images: string[] = [];
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        images.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
      }
    }
    return images;
  } catch (error) {
    console.error('Error editing image:', error);
    throw error;
  }
};

export const analyzeImage = async (
  prompt: string,
  base64ImageData: string,
  mimeType: string,
): Promise<string> => {
  try {
    const ai = getAIInstance();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        systemInstruction: "Sempre responda em português." // Garante que a resposta esteja em português
      }
    });
    return response.text;
  } catch (error) {
    console.error('Error analyzing image:', error);
    throw error;
  }
};

export const createChatSession = async (modelName: string, systemInstruction?: string) => {
  try {
    const ai = getAIInstance();
    const chat = ai.chats.create({
      model: modelName,
      config: systemInstruction ? { systemInstruction } : undefined,
    });
    return chat;
  } catch (error) {
    console.error('Error creating chat session:', error);
    throw error;
  }
};

export const sendMessageToChat = async (chat: ReturnType<GoogleGenAI['chats']['create']>, message: string): Promise<ChatMessage> => {
  try {
    const response = await chat.sendMessageStream({ message: message });
    let fullResponseText = '';
    for await (const chunk of response) {
      fullResponseText += chunk.text;
    }
    return { role: 'model', text: fullResponseText };
  } catch (error) {
    console.error('Error sending message to chat:', error);
    throw error;
  }
};

export const connectLiveSession = async (
  callbacks: LiveSessionCallbacks,
  audioContext: AudioContext, // Pass the input AudioContext
  outputAudioContext: AudioContext, // Pass the output AudioContext
  systemInstruction?: string,
  onAudioOutputReady?: (source: AudioBufferSourceNode) => void
): Promise<LiveSessionController> => {
  const ai = getAIInstance();
  let nextStartTime = 0;
  const sources = new Set<AudioBufferSourceNode>();

  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: () => {
        console.debug('Live session opened.');
        callbacks.onopen();
      },
      onmessage: async (message) => {
        // Handle audio output
        const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (base64EncodedAudioString) {
          nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
          try {
            const audioBuffer = await decodeAudioData(
              decode(base64EncodedAudioString),
              outputAudioContext,
              24000, // Sample rate for output
              1,     // Number of channels
            );
            const source = outputAudioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputAudioContext.destination); // Connect directly to output context destination
            source.addEventListener('ended', () => {
              sources.delete(source);
            });

            source.start(nextStartTime);
            nextStartTime += audioBuffer.duration;
            sources.add(source);
            if (onAudioOutputReady) {
              onAudioOutputReady(source); // Callback for when audio is ready to play
            }
          } catch (error) {
            console.error('Error decoding/playing audio data:', error);
          }
        }

        const interrupted = message.serverContent?.interrupted;
        if (interrupted) {
          for (const source of sources.values()) {
            source.stop();
            sources.delete(source);
          }
          nextStartTime = 0;
          console.debug('Live session interrupted, clearing audio queue.');
        }

        // Pass message to user-defined callback
        await callbacks.onmessage(message);
      },
      onerror: (e) => {
        console.error('Live session error:', e);
        callbacks.onerror(e);
      },
      onclose: (e) => {
        console.debug('Live session closed.');
        callbacks.onclose(e);
      },
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // Default voice
      },
      systemInstruction: systemInstruction || 'Você é um assistente de IA amigável e útil.',
      inputAudioTranscription: {}, // Enable transcription for user input audio
      outputAudioTranscription: {}, // Enable transcription for model output audio
    },
  });

  // Wait for the session to connect
  const session = await sessionPromise;

  return {
    sendRealtimeInput: (input) => {
      // Use the resolved session to send input
      session.sendRealtimeInput(input);
    },
    sendToolResponse: (toolResponse) => {
      session.sendToolResponse(toolResponse);
    },
    close: () => {
      session.close();
      for (const source of sources.values()) {
        source.stop();
        sources.delete(source);
      }
      if (audioContext.state === 'running') audioContext.close();
      if (outputAudioContext.state === 'running') outputAudioContext.close();
    },
  };
};

export const createBlob = (data: Float32Array): { data: string; mimeType: string } => {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000', // Supported audio MIME type for live API
  };
};

// Helper for blob to base64 for image streaming
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // Extract base64 part
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};