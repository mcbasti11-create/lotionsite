
import { GoogleGenAI } from "@google/genai";

// Stateless approach - create a new instance for each request
export const transformTextWithAi = async (
    textToTransform: string,
    action: 'improve' | 'shorten' | 'expand'
): Promise<string> => {
    try {
        // Get API key from environment
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
        if (!apiKey) {
            return "Fehler: API-Schlüssel nicht gefunden. Bitte überprüfe deine Umgebungsvariablen.";
        }
        
        // Create a fresh instance for this request
        const ai = new GoogleGenAI({ apiKey });
        
        const prompts = {
            improve: `Du bist ein Experte für Lektorat. Überprüfe den folgenden Text und verbessere seine Klarheit, Rechtschreibung und Grammatik. Gib nur den verbesserten Text zurück. Text: "${textToTransform}"`,
            shorten: `Du bist ein Experte für Zusammenfassungen. Fasse den folgenden Text zu einer kürzeren Version zusammen, wobei die Kernaussage erhalten bleibt. Gib nur den gekürzten Text zurück. Text: "${textToTransform}"`,
            expand: `Du bist ein Experte für Texterstellung. Führe den folgenden Text aus, indem du mehr Details und Kontext hinzufügst. Gib nur den erweiterten Text zurück. Text: "${textToTransform}"`,
        };

        const result = await ai.models.generateContent({
            model: "gemini-2.0-flash-exp",
            contents: prompts[action]
        });
        
        return result.text || "Keine Antwort erhalten.";
    } catch (error) {
        console.error("Fehler bei der Gemini API-Anfrage für Texttransformation:", error);
        if (error instanceof Error) {
            return `Fehler: ${error.message}`;
        }
        return "Fehler: Ein unbekannter Fehler ist aufgetreten.";
    }
};

export interface ChatHistoryItem {
    role: 'user' | 'model';
    text: string;
}

export const generateChatResponse = async (
    prompt: string,
    history: ChatHistoryItem[],
    systemInstruction: string
): Promise<string> => {
    // Get API key from environment
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    if (!apiKey) {
        throw new Error("API-Schlüssel nicht gefunden. Bitte überprüfe deine Umgebungsvariablen.");
    }
    
    try {
        // Create a fresh instance for this request
        const ai = new GoogleGenAI({ apiKey });
        
        // Convert history to the format expected by the Gemini API
        const contents: any[] = [];
        
        // Add system instruction as the first message
        contents.push({
            role: 'user',
            parts: [{ text: systemInstruction }]
        });
        
        // Add a model response to acknowledge the system instruction
        contents.push({
            role: 'model',
            parts: [{ text: 'Verstanden. Ich werde dir helfen.' }]
        });
        
        // Add the conversation history
        for (const msg of history) {
            contents.push({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            });
        }
        
        // Add the current prompt
        contents.push({
            role: 'user',
            parts: [{ text: prompt }]
        });
        
        // Generate content with full history
        const result = await ai.models.generateContent({
            model: "gemini-2.0-flash-exp",
            contents: contents,
            config: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1000,
            }
        });
        
        return result.text || "Keine Antwort erhalten.";
    } catch (error) {
        console.error("Fehler bei der Gemini Chat API-Anfrage:", error);
        throw error;
    }
};

export const editContentWithAi = async (
    currentContent: string,
    instruction: string
): Promise<string> => {
    try {
        // Get API key from environment
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
        if (!apiKey) {
            throw new Error("API-Schlüssel nicht gefunden. Bitte überprüfe deine Umgebungsvariablen.");
        }
        
        // Create a fresh instance for this request
        const ai = new GoogleGenAI({ apiKey });
        
        const prompt = `Du bist ein hilfreicher Assistent, der Notizen bearbeitet. Der Benutzer hat folgende Anweisung gegeben:

"${instruction}"

Hier ist der aktuelle Inhalt der Notiz:
---
${currentContent}
---

Führe die Anweisung aus und gib AUSSCHLIESSLICH den vollständigen bearbeiteten Inhalt der Notiz zurück. Füge KEINE Erklärungen, Kommentare oder zusätzlichen Text hinzu. Gib nur den bearbeiteten Notizinhalt zurück.`;

        const result = await ai.models.generateContent({
            model: "gemini-2.0-flash-exp",
            contents: prompt,
            config: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2000,
            }
        });
        
        return result.text || currentContent;
    } catch (error) {
        console.error("Fehler bei der Gemini API-Anfrage für Inhaltsbearbeitung:", error);
        throw error;
    }
};

export const generateAiImage = async (prompt: string): Promise<string> => {
    // Get API key from environment
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    if (!apiKey) {
        throw new Error("API-Schlüssel nicht gefunden. Bitte überprüfe deine Umgebungsvariablen.");
    }
    
    const maxRetries = 2;
    let lastError: Error | null = null;
    
    // Implement retry logic
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            if (attempt > 0) {
                console.log(`Bildgenerierung: Versuch ${attempt}/${maxRetries}`);
            }
            
            // Create a fresh instance for this attempt
            const ai = new GoogleGenAI({ apiKey });
            
            // Generate image
            const response = await ai.models.generateImages({
                model: "imagen-3.0-generate-001",
                prompt: prompt,
                config: {
                    numberOfImages: 1,
                    aspectRatio: "1:1",
                }
            });
        
            if (response.images && response.images.length > 0) {
                // Return the base64 data
                const image = response.images[0];
                if (image.image?.bytesBase64Encoded) {
                    return image.image.bytesBase64Encoded;
                } else {
                    throw new Error("Kein Base64-Bild in der Antwort gefunden.");
                }
            } else {
                throw new Error("Es wurde kein Bild generiert.");
            }
        } catch (error) {
            console.error(`Fehler bei der Gemini Image API-Anfrage (Versuch ${attempt + 1}/${maxRetries + 1}):`, error);
            lastError = error instanceof Error 
                ? new Error(`Das Bild konnte nicht generiert werden. ${error.message}`)
                : new Error("Ein unbekannter Fehler ist beim Generieren des Bildes aufgetreten.");
                
            // If this is the last attempt, don't wait
            if (attempt < maxRetries) {
                // Wait a bit before retrying (exponential backoff)
                await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
            }
        }
    }
    
    // If we get here, all attempts failed
    throw lastError || new Error("Bildgenerierung fehlgeschlagen nach mehreren Versuchen.");
};