import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error("No API key found in .env");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function runDemo() {
    console.log("=========================================");
    console.log("🌾 SMART AGRI SYSTEM - BACKEND AI DEMO 🌾");
    console.log("=========================================\n");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 1. ADVISORY DEMO
    console.log("--> Testing Smart Advisory Logic...");
    const systemPrompt = "You are an expert Indian Agronomist. Respond in simple language. Use the provided soil, weather, and crop data to give precise, actionable advice.";
    const context = { soilType: 'Loamy', weather: 'Sunny, no rain expected' };
    const message = "Should I water my wheat crop today?";
    const advisoryPrompt = `${systemPrompt}\n\nContext: ${JSON.stringify(context)}\n\nFarmer's Question: ${message}`;
    
    try {
        const result1 = await model.generateContent(advisoryPrompt);
        console.log("Farmer asks:", message);
        console.log("Agronomist (Gemini) replies:\n", result1.response.text());
    } catch(e) {
        console.error("Error calling Gemini:", e);
    }

    console.log("\n-----------------------------------------\n");

    // 2. CROP RECOMMENDATION DEMO
    console.log("--> Testing Crop Recommendation Logic...");
    const profile = { soilType: 'Loamy', waterDepth: '45ft', weather: 'Sunny, 30°C' };
    const cropPrompt = `As an expert Indian Agronomist, recommend the top 3 crops to plant based on the following farm profile:
Soil Type: ${profile.soilType}
Groundwater Depth: ${profile.waterDepth}
Upcoming Weather: ${profile.weather}

Provide a brief, numbered list with the crop name and a short 1-sentence reason why it is suitable.`;

    try {
        const result2 = await model.generateContent(cropPrompt);
        console.log("Farm Profile:", profile);
        console.log("Gemini Recommendations:\n", result2.response.text());
    } catch(e) {
        console.error("Error calling Gemini:", e);
    }

    console.log("\n=========================================");
    console.log("✅ Demo Completed Successfully!");
}

runDemo();
