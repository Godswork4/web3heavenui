import { ArchitectResponse } from "../types";

const AGENT_URL = 'http://127.0.0.1:8787/'; // Note the trailing slash, NO /api/chat // Common AI SDK path

export const callHeavenArchitect = async (goal: string): Promise<ArchitectResponse> => {
  try {
    // 1. Call the Agent
    const response = await fetch(AGENT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: goal }] }),
    });

    if (!response.ok) throw new Error(`Agent Error: ${response.statusText}`);

    // 2. Get the Agent's Reply (Text)
    // The agent might stream, but fetch().text() waits for the full body
    const text = await response.text(); 
    
    // 3. Parse JSON
    // We assume the Agent returns raw JSON text because we will instruct it to.
    // If it returns markdown (```json ... ```), we clean it.
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
        return JSON.parse(cleanJson) as ArchitectResponse;
    } catch (e) {
        console.warn("Agent returned unstructured text. Using fallback.", text);
        // Fallback structure if the agent just chats normally
        return {
            summary: text,
            tasks: [
                { title: "Review Agent Response", description: "The agent replied with text instead of JSON.", required_agent_role: "Human" }
            ]
        };
    }

  } catch (error) {
    console.error("Failed to contact Heaven Architect:", error);
    throw error;
  }
};