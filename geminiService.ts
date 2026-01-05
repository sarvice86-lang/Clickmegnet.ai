import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSafetySettings = () => [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
];

/**
 * Generates a YouTube thumbnail based on a text prompt and style.
 */
export const generateThumbnail = async (
  prompt: string,
  style: string,
  aspectRatio: string = "16:9",
  base64ReferenceImage?: string
): Promise<string> => {
  try {
    // Reverting to 2.5 Flash Image to avoid Permission Denied (403) errors on Pro model
    const model = 'gemini-2.5-flash-image';
    
    // Construct a rich prompt for the image model
    let enhancedPrompt = `Create a high-quality YouTube thumbnail. 
    Topic/Scene: ${prompt}.
    Style: ${style}. 
    Details: Ultra-realistic textures, perfect lighting, professional composition, viral aesthetic.
    Ensure the image is vibrant, has high contrast, and emotional appeal suitable for a viral video.`;

    const parts: any[] = [];

    // If there is a reference image (e.g. for face swap/persona), add it
    if (base64ReferenceImage) {
        enhancedPrompt += " Use the first provided image as a visual reference for the character or composition, but generate a NEW high-quality thumbnail image based on the topic.";

        // Extract real MIME type from the data URL
        const mimeMatch = base64ReferenceImage.match(/^data:(image\/[a-zA-Z+]+);base64,/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

        // Strip prefix to get raw base64
        const cleanBase64 = base64ReferenceImage.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
        
        parts.push({
            inlineData: {
                data: cleanBase64,
                mimeType: mimeType
            }
        });
    }

    parts.push({ text: enhancedPrompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          parts: parts,
        }
      ],
      config: {
        // @ts-ignore - Types for imageConfig are being inferred
        imageConfig: {
            aspectRatio: aspectRatio, // "16:9" or "9:16"
            // imageSize is not supported by gemini-2.5-flash-image
        },
        safetySettings: getSafetySettings(),
      }
    });

    let textResponse = "";

    // Extract image from response
    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
        if (part.text) {
          textResponse += part.text;
        }
      }
    }

    // Handle failure cases
    if (response.candidates && response.candidates[0].finishReason) {
         const reason = response.candidates[0].finishReason;
         if (reason === 'SAFETY' || reason === 'IMAGE_SAFETY') {
             throw new Error("Generation blocked by safety filters. Please try a different prompt or remove potential sensitive terms.");
         }
         if (textResponse) {
             throw new Error(`AI Response: ${textResponse}`);
         }
         throw new Error(`Generation stopped due to: ${reason}`);
    }

    if (textResponse) {
        throw new Error(`AI Response (No Image): ${textResponse}`);
    }

    throw new Error("No image data found in response. Try a different prompt or reference image.");

  } catch (error) {
    console.error("Error generating thumbnail:", error);
    throw error;
  }
};

/**
 * Edits an existing image based on instructions.
 */
export const editImage = async (
  base64Image: string,
  instruction: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash-image';
    
    // Extract real MIME type from the data URL
    const mimeMatch = base64Image.match(/^data:(image\/[a-zA-Z+]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const cleanBase64 = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

    const prompt = `Edit this image. Instruction: ${instruction}. 
    Maintain the core composition but apply the requested changes vividly. 
    Ensure high resolution and viral YouTube thumbnail quality.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType
              }
            },
            { text: prompt }
          ],
        }
      ],
      config: {
        safetySettings: getSafetySettings(),
      }
    });

    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("Could not edit image. The model might have refused the instruction or failed to generate pixel data.");

  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

/**
 * Generates catchy YouTube titles based on a topic.
 */
export const generateTitles = async (topic: string, tone: string): Promise<string[]> => {
  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `Generate 5 viral, high-CTR YouTube video titles for a video about: "${topic}".
    The tone should be: ${tone}.
    Return the result as a JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const jsonText = response.text || "[]";
    return JSON.parse(jsonText);

  } catch (error) {
    console.error("Error generating titles:", error);
    throw error;
  }
};