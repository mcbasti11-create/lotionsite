
import { GoogleGenAI } from "@google/genai";

// API_KEY is automatically injected by the environment.
// Do not add it here.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const transformTextWithAi = async (
    textToTransform: string,
    action: 'improve' | 'shorten' | 'expand'
): Promise<string> => {
    const model = 'gemini-2.5-flash'; // Flash is suitable for these quick edits
    const prompts = {
        improve: `Du bist ein Experte für Lektorat. Überprüfe den folgenden Text und verbessere seine Klarheit, Rechtschreibung und Grammatik. Gib nur den verbesserten Text zurück. Text: "${textToTransform}"`,
        shorten: `Du bist ein Experte für Zusammenfassungen. Fasse den folgenden Text zu einer kürzeren Version zusammen, wobei die Kernaussage erhalten bleibt. Gib nur den gekürzten Text zurück. Text: "${textToTransform}"`,
        expand: `Du bist ein Experte für Texterstellung. Führe den folgenden Text aus, indem du mehr Details und Kontext hinzufügst. Gib nur den erweiterten Text zurück. Text: "${textToTransform}"`,
    };

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompts[action],
        });
        return response.text;
    } catch (error) {
        console.error("Fehler bei der Gemini API-Anfrage für Texttransformation:", error);
        if (error instanceof Error) {
            return `Fehler: ${error.message}`;
        }
        return "Fehler: Ein unbekannter Fehler ist aufgetreten.";
    }
};


export const generateAiImage = async (prompt: string): Promise<string> => {
    const model = 'imagen-4.0-generate-001';
    try {
      const response = await ai.models.generateImages({
        model: model,
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });
  
      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return base64ImageBytes;
      } else {
        throw new Error("Es wurde kein Bild generiert.");
      }
    } catch (error) {
      console.error("Fehler bei der Gemini Image API-Anfrage:", error);
      if (error instanceof Error) {
          throw new Error(`Das Bild konnte nicht generiert werden. ${error.message}`);
      }
      throw new Error("Ein unbekannter Fehler ist beim Generieren des Bildes aufgetreten.");
    }
  };