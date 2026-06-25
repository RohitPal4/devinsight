import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiService{
    private genAI: GoogleGenerativeAI;

    constructor(){
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not defined in the .env file");
        }

        // setup the genai client

        this.genAI = new GoogleGenerativeAI(apiKey);

    }

    public async analyzeCodeBase(files: any[]){
        try {

           const model = this.genAI.getGenerativeModel({model:  "gemini-2.5-flash"});

           // 2. Build a prompt explaining what we want the AI to do
            const prompt = `
            You are an expert software engineer. Please analyze this codebase and provide a summary of what it does.
            Here is the file structure:
            ${JSON.stringify(files, null, 2)}
            `;

            const result = await model.generateContent(prompt);

            // Return the text from the response
            return result.response.text();

            
        } catch (error) {
            console.error("Error analyzing codebase:", error);
            throw new Error("Failed to analyze codebase with Gemini");
        }
    }

    
}