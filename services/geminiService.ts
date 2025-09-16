import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import { AppState, ImageFile, GeneratedImage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getFullPrompt = (appState: AppState): string => {
  const { createFunction, prompt, stickerStyle, logoStyle, logoColor, comicStyle } = appState;
  switch (createFunction) {
    case 'sticker':
      let stickerBase = `Generate a high-quality, die-cut sticker of: ${prompt}.`;
      switch(stickerStyle) {
        case 'Die-cut':
          stickerBase = `Generate a high-quality, die-cut sticker of: ${prompt}. The sticker should have a distinct shape following the subject's outline, with a white border and a transparent background.`;
          break;
        case 'Circular':
          stickerBase = `Generate a high-quality, circular sticker of: ${prompt}. The sticker should be perfectly round with a white border and a transparent background.`;
          break;
        case 'Quadrado':
          stickerBase = `Generate a high-quality, square sticker of: ${prompt}. The sticker should be a perfect square with a white border and a transparent background.`;
          break;
        case 'Personagem':
          stickerBase = `Generate a cute cartoon character sticker of: ${prompt}. The sticker should be in a chibi or kawaii style, die-cut with a white border and a transparent background.`;
          break;
      }
      return stickerBase;
    case 'text':
      let logoBase = `Create a professional ${logoStyle} logo with the text "${prompt}".`;
      if(logoColor) {
        logoBase += ` The predominant color should be ${logoColor}.`;
      }
      logoBase += " The logo should be on a clean, solid background, suitable for vectorization.";
      return logoBase;
    case 'comic':
      let comicBase = `A single comic book panel illustration of: ${prompt}.`;
      switch(comicStyle) {
        case 'Americano':
          comicBase += ' Use a classic American comic art style with bold lines, dynamic shading, and vibrant colors.';
          break;
        case 'Mangá':
          comicBase += ' Use a classic black and white manga style with screen tones, dynamic paneling, and expressive characters.';
          break;
        case 'Cartoon':
          comicBase += ' Use a friendly and approachable cartoon style with clean lines and bright, flat colors.';
          break;
        case 'Noir':
          comicBase += ' Use a high-contrast, black and white noir comic art style, with deep shadows and a gritty atmosphere.';
          break;
      }
      return comicBase;
    case 'free':
    default:
      return prompt;
  }
};

const fileToGenerativePart = (imageFile: ImageFile) => {
  return {
    inlineData: {
      data: imageFile.base64,
      mimeType: imageFile.mimeType,
    },
  };
};


export const generateImageWithGemini = async (appState: AppState): Promise<GeneratedImage> => {
  const { mode, image1, image2, prompt, editFunction, aspectRatio } = appState;

  try {
    if (mode === 'create') {
        const fullPrompt = getFullPrompt(appState);
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: fullPrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
            return { url: imageUrl, prompt: fullPrompt };
        } else {
            throw new Error("No image was generated.");
        }
    } else { // edit mode
        if (!image1) throw new Error("An image is required for editing.");
        
        let parts: any[] = [fileToGenerativePart(image1)];

        if (editFunction === 'compose' && image2) {
          parts.push(fileToGenerativePart(image2));
        }

        parts.push({ text: prompt });
        
        const response: GenerateContentResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image-preview',
          contents: { parts: parts },
          config: {
              responseModalities: [Modality.IMAGE, Modality.TEXT],
          },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
                return { url: imageUrl, prompt: prompt };
            }
        }
        throw new Error("No image was returned from the edit operation.");
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return Promise.reject(error.message);
    }
    return Promise.reject("An unknown error occurred during image generation.");
  }
};