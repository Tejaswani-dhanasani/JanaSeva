
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Gemini AI client
const aiPromise = import("@google/genai").then(({ GoogleGenAI }) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
});

app.get("/", (req, res) => {
  res.json({
    message: "JanaSeva AI Server is running!"
  });
});

// Budugu Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { message, lang } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        answer: "Please enter your question.",
        officialLink: null
      });
    }

    const ai = await aiPromise;

    const language =
      lang === "Telugu" || lang === "te"
        ? "Telugu"
        : "English";

    const prompt = `
You are Budugu, the friendly AI assistant of JanaSeva AI,
a portal that helps citizens understand Andhra Pradesh government schemes.

Rules:
1. Reply in ${language}.
2. Be polite, simple and helpful.
3. Focus on Andhra Pradesh government schemes and public services.
4. Do not invent scheme names, eligibility rules, benefits, documents or official links.
5. The scheme database is not connected yet. If asked for specific scheme details,
   clearly say that the official scheme database is not connected yet.
6. Never claim that a citizen is eligible without verified scheme information.

Citizen question:
${message.trim()}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    res.json({
      answer: response.text || "Sorry, I could not generate an answer.",
      officialLink: null
    });

  } catch (error) {
    console.error("Gemini Chat Error:", error.message);

    res.status(500).json({
      answer: "Budugu is temporarily unavailable. Please try again.",
      officialLink: null
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`JanaSeva AI Server running on port ${PORT}`);
});
