import express from "express";
import OpenAI from "openai";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { soilType, waterDepth, weather, language = "English" } = req.body;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: "OpenAI API key is not configured." });
    }

    const openai = new OpenAI({ apiKey });

    const prompt = `As an expert Indian Agronomist, recommend the top 3 crops to plant based on the following farm profile:
Soil Type: ${soilType || 'Unknown'}
Groundwater Depth: ${waterDepth || 'Unknown'}
Upcoming Weather: ${weather || 'Unknown'}

Provide a brief, numbered list with the crop name and a short 1-sentence reason why it is suitable.
YOU MUST RESPOND ENTIRELY IN THIS LANGUAGE: ${language}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500
    });

    // Parse the response into a list of strings
    const text = response.choices[0]?.message?.content || "";
    const recommendations = text.split('\n').filter(line => line.trim().length > 0);

    return res.json({ recommendations });
  } catch (error: any) {
    console.error("Crop Recommendation Error, using fallback:", error.message);
    
    // HACKATHON FALLBACK
    const { language = "English" } = req.body || {};
    let fallbackEn = [
      "1. Sorghum (Jowar) - Highly drought resistant and perfect for loamy soil.",
      "2. Pearl Millet (Bajra) - Grows well with minimal water and warm weather.",
      "3. Green Gram (Moong) - A short-duration crop that requires very little irrigation."
    ];
    let fallbackHi = [
      "1. ज्वार - अत्यधिक सूखा प्रतिरोधी और दोमट मिट्टी के लिए उत्तम।",
      "2. बाजरा - कम पानी और गर्म मौसम में अच्छी तरह बढ़ता है।",
      "3. मूंग - एक कम अवधि वाली फसल जिसे बहुत कम सिंचाई की आवश्यकता होती है।"
    ];
    let fallbackTe = [
      "1. జొన్న - కరువును తట్టుకుంటుంది మరియు బంకమట్టికి సరైనది.",
      "2. సజ్జలు - తక్కువ నీరు మరియు వెచ్చని వాతావరణంలో బాగా పెరుగుతాయి.",
      "3. పెసలు - చాలా తక్కువ నీటిపారుదల అవసరమయ్యే స్వల్పకాలిక పంట."
    ];

    const recommendations = language === 'Hindi' ? fallbackHi : language === 'Telugu' ? fallbackTe : fallbackEn;
    return res.json({ recommendations });
  }
});

export default router;
