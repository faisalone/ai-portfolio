
import { GoogleGenerativeAI } from "@google/generative-ai";

// Ensure API Key is present
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

interface GeneratedProjectContext {
    title_suggestion: string;
    summary: string;
    technical_tags: string[];
    case_study: string;
}

export async function generateProjectContext(description: string, imageUrl?: string): Promise<GeneratedProjectContext> {
    if (!genAI) {
        console.warn("GEMINI_API_KEY not found. Returning mock data.");
        return getMockData(description);
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        const promptText = `
      You are an expert tech portfolio curator. 
      Analyze the following project description: "${description}"
      ${imageUrl ? "Also analyze the attached screenshot of the project interface to infer features, aesthetics, and category." : ""}
      
      Output a JSON object with the following fields:
      - title_suggestion: A professional, catchy title for this project.
      - summary: A 2-sentence summary of the project.
      - technical_tags: An array of strings representing the likely tech stack (e.g. "Next.js").
      - case_study: A detailed markdown string (without surrounding quotes) structured with headers: Challenge, Solution, Key Features, Technical details.

      Ensure the response is valid JSON. Do not wrap in markdown code blocks.
    `;

        const parts: any[] = [{ text: promptText }];

        if (imageUrl) {
            try {
                const imageResp = await fetch(imageUrl);
                const imageBuffer = await imageResp.arrayBuffer();
                parts.push({
                    inlineData: {
                        data: Buffer.from(imageBuffer).toString("base64"),
                        mimeType: imageResp.headers.get("content-type") || "image/jpeg"
                    }
                });
            } catch (e) {
                console.error("Failed to fetch image for AI analysis:", e);
            }
        }

        const result = await model.generateContent(parts);
        const response = await result.response;
        let text = response.text();

        // Cleanup if model returns markdown code block
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();

        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini Generation Error:", error);
        return getMockData(description);
    }
}

function getMockData(description: string): GeneratedProjectContext {
    return {
        title_suggestion: "Project: " + description.substring(0, 15) + "...",
        summary: "AI service unavailable. This is a placeholder summary.",
        technical_tags: ["Mock", "Data"],
        case_study: "# AI Unavailable\n\nPlease add GEMINI_API_KEY to your .env file to enable real AI generation."
    };
}
