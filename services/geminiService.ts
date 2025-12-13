import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ImageSize } from "../types";

const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateThreeWords = async (letter: string): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Cite exatamente 3 palavras simples em Português que comecem com a letra "${letter}" para uma criança de 4 anos. Retorne APENAS as palavras separadas por vírgula, sem numeração e sem texto extra. Exemplo: "Abelha, Avião, Amor"`,
    });
    
    const text = response.text || "";
    // Limpa e separa por vírgula
    return text.split(',').map(w => w.trim()).filter(w => w.length > 0);
  } catch (error) {
    console.error("Error generating text:", error);
    return ["Mágica", "Mundo", "Maravilha"]; // Fallback
  }
};

export const generateMagicImage = async (prompt: string, size: ImageSize): Promise<string | null> => {
  try {
    const ai = getAiClient();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: size,
        },
      },
    });

    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString: string = part.inlineData.data;
          return `data:image/png;base64,${base64EncodeString}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
};

export const generateStory = async (character: string, place: string, object: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Crie uma micro-história infantil (máximo 4 frases curtas) para uma criança de 4 anos.
      Personagem principal: ${character}.
      Lugar: ${place}.
      Objeto encontrado: ${object}.
      
      A história deve ser engraçada, simples e ter um final feliz.
      Não use títulos. Escreva apenas o texto da história.`,
    });
    
    return response.text || "Era uma vez um amigo que viveu uma grande aventura!";
  } catch (error) {
    console.error("Error generating story:", error);
    return `Era uma vez um ${character} que foi para ${place} e achou um ${object}. Foi muito divertido!`; // Fallback
  }
};