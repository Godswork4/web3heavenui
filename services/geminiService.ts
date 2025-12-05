import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ArchitectResponse } from "../types";

// Helper to get AI client. 
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key is missing.");
    throw new Error("API Key is missing. Please provide a valid Gemini API Key.");
  }
  return new GoogleGenAI({ apiKey });
};

// Retry helper for robustness against transient network/RPC errors
async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.warn(`Gemini API call failed. Retrying... (${retries} left)`, error);
    if (retries <= 0) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return withRetry(fn, retries - 1, delay * 1.5);
  }
}

export const generateArchitecturePlan = async (goal: string): Promise<ArchitectResponse> => {
  const ai = getAiClient();
  
  const systemInstruction = `
    You are 'NullShot', the Chief Architect of Heaven, an agentic construction company.
    Your role is to take a high-level user goal (e.g., "Build a DAO") and break it down into 3-5 concrete, technical tasks.
    For each task, you must identify the specific type of AI agent needed from the 'Edenlayer' network (e.g., 'Solidity-Auditor', 'Frontend-Scaffolder').
    
    Return a strictly structured JSON object.
    Do not be conversational. Be technical, precise, and authoritative.
  `;

  try {
    const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `User Goal: "${goal}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A one-sentence technical summary of the architecture." },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  required_agent_role: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    }));

    const text = response.text;
    if (!text) throw new Error("Empty response from Architect");
    return JSON.parse(text) as ArchitectResponse;
  } catch (error) {
    console.error("Architect plan generation failed", error);
    // Fallback response
    return {
      summary: "System architecture generation failed. Proceeding with manual override.",
      tasks: [
        { title: "Manual Override", description: "The architect failed to respond. Manual intervention required.", required_agent_role: "System-Admin" }
      ]
    };
  }
};

export const generateContractCode = async (description: string): Promise<string> => {
  const ai = getAiClient();
  const systemInstruction = "You are an expert Solidity developer. Write a smart contract based on the description. Return only the code. Do not include markdown formatting like ```solidity.";
  
  try {
    const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: description,
      config: { systemInstruction }
    }));
    
    let code = response.text || "// Contract generation failed";
    // Cleanup any leaked markdown
    code = code.replace(/```solidity/g, '').replace(/```/g, '');
    return code;
  } catch (error) {
    console.error("Contract generation failed", error);
    return "// Error generating contract code. Please check system logs.";
  }
};

export const generateRefinementSuggestion = async (goal: string, tasks: any[]): Promise<string> => {
  const ai = getAiClient();
  try {
    const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Goal: ${goal}. Tasks: ${JSON.stringify(tasks)}. Suggest a very short, specific next refinement step for the user (max 10 words).`,
    }));
    return response.text || "Refine parameters.";
  } catch (error) {
    return "Refine instructions.";
  }
};

export const generateFrontendScaffold = async (goal: string): Promise<{name: string, content: string, folder: string}[]> => {
  const ai = getAiClient();
  
  try {
      // Reduced complexity to prevent timeouts
      const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Create a minimal React frontend scaffold for a dApp with goal: "${goal}". 
        Return a JSON array of 2 files: 'App.tsx' and 'styles.css'. 
        Keep the content concise.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        content: { type: Type.STRING },
                        folder: { type: Type.STRING }
                    }
                }
            }
        }
      }));

      const text = response.text;
      if (!text) throw new Error("No text response");
      return JSON.parse(text);
  } catch (e) {
      console.error("Frontend generation failed, returning skeleton", e);
      // Fallback to prevent app crash and allow workflow to complete
      return [
          { 
            name: "App.tsx", 
            content: "export default function App() { return <div className=\"p-4\">Frontend Generation Pending... Check logs.</div> }", 
            folder: "src" 
          },
          { 
            name: "error.log", 
            content: `Generation failed: ${e instanceof Error ? e.message : 'Unknown error'}`, 
            folder: "logs" 
          }
      ];
  }
};