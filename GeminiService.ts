import { GoogleGenAI } from "@google/genai";
import { EventType } from './types';

// Create a singleton instance getter.
// This avoids initializing on module load, preventing the app from crashing
// if the API_KEY is not set. The error will be thrown only when the AI feature is used.
let ai: GoogleGenAI | null = null;
const getAiInstance = (): GoogleGenAI => {
    if (!ai) {
        // This check prevents a ReferenceError in browser environments where `process` is not defined,
        // and also a TypeError if `process.env` is not defined on a polyfilled `process` object.
        const API_KEY = (typeof process !== 'undefined' && typeof process.env !== 'undefined') ? process.env.API_KEY : undefined;

        if (!API_KEY) {
            throw new Error("API_KEY environment variable not set. Please configure it in your environment secrets.");
        }
        ai = new GoogleGenAI({ apiKey: API_KEY });
    }
    return ai;
};

export const GeminiService = {
    async generateDescription(title: string, startDate: string, endDate?: string, eventType?: EventType): Promise<string> {
        let prompt = `For a historical timeline, generate a concise, historically accurate, one-paragraph description for the event titled "${title}".\n\n`;
        prompt += `The event began on ${startDate}.`;

        if (endDate) {
            prompt += ` It lasted until ${endDate}, so please consider this duration in your description.\n\n`;
        } else {
            prompt += `\n\n`;
        }

        if (eventType) {
            prompt += `This event is categorized as a "${eventType.toLowerCase().replace('_', ' ')}". Please tailor the description accordingly:\n`;
            switch (eventType) {
                case EventType.Discovery:
                    prompt += `- As a 'Discovery', focus on what was uncovered, the key individuals involved, and the immediate or long-term impact of this new knowledge.`;
                    break;
                case EventType.Invention:
                    prompt += `- As an 'Invention', describe what was created, who the inventor was, the problem it solved, and how it changed technology or society.`;
                    break;
                case EventType.Conflict:
                    prompt += `- As a 'Conflict', detail the primary parties involved, the main causes of the conflict, and its significant consequences or resolutions. Emphasize the stakes and outcome.`;
                    break;
                case EventType.Milestone:
                    prompt += `- As a 'Milestone', explain what makes this event a significant achievement or turning point, who was responsible, and its lasting importance or legacy.`;
                    break;
                case EventType.SocialMovement:
                    prompt += `- As a 'Social Movement', describe its main goals, key figures or groups, the methods used, and its overall impact on society and culture.`;
                    break;
                case EventType.EconomicEvent:
                    prompt += `- As an 'Economic Event', explain its causes, its effects on markets or economies, and its broader significance for society and financial systems.`;
                    break;
            }
            prompt += `\n\n`;
        }

        prompt += `The description should be engaging, easy to understand for a general audience, and focus on the event's overall significance.`;
        
        try {
            const aiInstance = getAiInstance(); // Lazy initialization
            const response = await aiInstance.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            
            return response.text;
        } catch (error) {
            console.error("Error generating content with Gemini API:", error);
            // Re-throw to be handled by the caller, which will display an alert.
            throw error;
        }
    },
    
    async generateImage(title: string, description: string): Promise<string> {
        const prompt = `Create a high-quality, photorealistic image that artistically represents the historical event titled "${title}".
        
        Event Description: "${description}"

        The image should capture the essence and mood of this historical moment. It needs to be visually compelling and suitable for a historical timeline. Avoid including any text, logos, or watermarks in the image. The style should be realistic and historically appropriate.`;

        try {
            const aiInstance = getAiInstance();
            const response = await aiInstance.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: prompt,
                config: {
                  numberOfImages: 1,
                  outputMimeType: 'image/png',
                },
            });

            if (response.generatedImages && response.generatedImages.length > 0) {
                return response.generatedImages[0].image.imageBytes;
            } else {
                throw new Error("AI did not return an image.");
            }
        } catch (error) {
            console.error("Error generating image with Gemini API:", error);
            throw error;
        }
    }
};