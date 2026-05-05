import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface WasteGuide {
  upcycling: {
    ideas: string[];
  };
  safety: {
    hazards: string[];
    precautions: string[];
  };
  recycling: {
    steps: string[];
  };
  disposal: {
    locations: string[];
    notes: string;
  };
}

export async function getWasteGuide(item: string): Promise<WasteGuide> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide a detailed waste management and upcycling guide for: "${item}".`,
    config: {
      systemInstruction: "You are a waste management expert. Provide clear, concise, and innovative advice. Ensure all sections are distinct and highly practical.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          upcycling: {
            type: Type.OBJECT,
            properties: {
              ideas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-5 innovative ways to reuse the item in daily life or around the home."
              }
            },
            required: ["ideas"]
          },
          safety: {
            type: Type.OBJECT,
            properties: {
              hazards: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of potential hazards (chemicals, sharp edges, etc.)."
              },
              precautions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Safety measures when handling or repurposing."
              }
            },
            required: ["hazards", "precautions"]
          },
          recycling: {
            type: Type.OBJECT,
            properties: {
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Step-by-step instructions on how to prepare the item for recycling (e.g., rinsing, removing labels)."
              }
            },
            required: ["steps"]
          },
          disposal: {
            type: Type.OBJECT,
            properties: {
              locations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Where these items are typically accepted (curbside, tech bins, centers)."
              },
              notes: {
                type: Type.STRING,
                description: "Additional context for local disposal."
              }
            },
            required: ["locations", "notes"]
          }
        },
        required: ["upcycling", "safety", "recycling", "disposal"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from Gemini");
  }

  try {
    return JSON.parse(text) as WasteGuide;
  } catch (error) {
    console.error("Failed to parse Gemini response:", text);
    throw new Error("Invalid response format from Gemini");
  }
}
