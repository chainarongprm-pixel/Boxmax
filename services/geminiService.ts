import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedSystem, SystemType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    systemName: { type: Type.STRING, description: "A creative name for the system" },
    description: { type: Type.STRING, description: "Short description of what the system does" },
    sheetStructure: {
      type: Type.ARRAY,
      description: "The structure of the Google Sheets database",
      items: {
        type: Type.OBJECT,
        properties: {
          sheetName: { type: Type.STRING },
          columns: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    },
    backendCode: {
      type: Type.STRING,
      description: "The full Google Apps Script (Code.gs) content. MUST include doGet and google.script.run handlers. Must be valid JavaScript."
    },
    frontendCode: {
      type: Type.STRING,
      description: "The full HTML/CSS/JS content for the web app interface. MUST use google.script.run for backend calls. Styling should be inline or CDN based."
    },
    setupInstructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step guide for a non-programmer to install this"
    }
  },
  required: ["systemName", "sheetStructure", "backendCode", "frontendCode", "setupInstructions"]
};

export const generateAppScriptSystem = async (userPrompt: string, systemType: SystemType): Promise<GeneratedSystem> => {
  const model = "gemini-2.5-flash";
  
  const typeInstruction = systemType === SystemType.CUSTOM 
    ? "The user needs a custom solution based entirely on their description."
    : `The user wants a ${systemType} system. Ensure the generated sheet structure and code follows best practices for a ${systemType} (e.g., specific columns, standard logic).`;

  const prompt = `
    You are an expert Google Apps Script and Web App developer. 
    Your goal is to help a non-programmer build a web application backed by Google Sheets.
    
    System Category: ${systemType}
    User Description: "${userPrompt}"
    
    Context: ${typeInstruction}

    **Language Processing Protocol:**
    1. **Analysis**: If the 'User Description' is in **Thai**, translate the *requirements* into English internally to design the system logic (Variable names, Function names, and Comments in code MUST be in English for standard coding practices).
    2. **Frontend UI**: If the input was Thai, the generated HTML Interface (Buttons, Labels, Table Headers, Alert messages) MUST be in **Thai**.
    3. **Instructions**: If the input was Thai, the 'setupInstructions' and 'description' fields MUST be in **Thai**.
    4. If the input is English, keep everything in English.
    
    **Code Formatting & Quality Rules:**
    - **Indentation**: Strictly use 2 spaces for indentation for both JS and HTML.
    - **Spacing**: Add blank lines between functions and logical blocks for readability.
    - **Comments**: Add concise, helpful comments explaining key logic (in English in code, but Thai in UI).
    - **Structure**: Nest HTML tags properly.
    
    Generate a complete solution including:
    1. Database structure (Sheet names and columns).
    2. Backend Code (Code.gs):
       - Must have a 'doGet' function to serve the HTML.
       - Must have utility functions to read/write to the defined sheets.
       - Must be secure and handle errors gracefully.
    3. Frontend Code (index.html):
       - A modern, responsive UI (use embedded CSS or Bootstrap/Tailwind CDN).
       - **CRITICAL**: Use 'google.script.run' to communicate with the backend functions.
       - Include success/failure handlers: 'google.script.run.withSuccessHandler(...).withFailureHandler(...).myFunction()'
       - **Style**: Use modern 2025 design principles (Glassmorphism, clean cards, soft shadows, rounded corners, Tailwind-like aesthetic).
    4. Clear instructions (in Thai if input is Thai).
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: systemSchema,
        temperature: 0.4, // Lower temperature for more deterministic code
      },
    });

    const text = response.text;
    if (!text) throw new Error("The AI model returned an empty response. Please try again.");
    
    try {
      // Clean potential markdown formatting from the response
      const cleanText = text.replace(/```json\n?|```/g, '').trim();
      return JSON.parse(cleanText) as GeneratedSystem;
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Raw text:", text);
      throw new Error("Failed to structure the AI response. The generated code might be incomplete. Please try a slightly different description.");
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    let errorMessage = "An unexpected error occurred while generating the system.";

    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Map common error codes to user-friendly messages
      if (errorMessage.includes("429")) {
        errorMessage = "The system is currently busy (Rate Limit). Please wait a minute and try again.";
      } else if (errorMessage.includes("503") || errorMessage.includes("500")) {
        errorMessage = "The AI service is temporarily unavailable. Please check your connection or try again later.";
      } else if (errorMessage.includes("SAFETY")) {
        errorMessage = "The request was blocked by safety filters. Please modify your description.";
      }
    }

    throw new Error(errorMessage);
  }
};