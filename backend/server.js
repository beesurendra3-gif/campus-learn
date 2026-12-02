const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const OpenAI = require("openai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
    res.json({
        message: "Campus Learn Backend is Running!"
    });
});

async function askAI(prompt) {
    if (!process.env.OPENAI_API_KEY) {
        throw new Error("OpenAI API key is missing.");
    }

    const response = await openai.responses.create({
        model: "gpt-4.1-mini",
        input: prompt
    });

    return response.output_text;
}

// AI Assistant
app.post("/api/assistant", async (req, res) => {
    try {
        const { subject, question, language } = req.body;

        if (!question) {
            return res.status(400).json({
                error: "Please enter a question."
            });
        }

        const answer = await askAI(
            `You are Campus Learn AI Assistant.
            Subject: ${subject || "General"}
            Language: ${language || "English"}
            Explain clearly with examples.
            Question: ${question}`
        );

        res.json({ answer });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Notes Generator
app.post("/api/notes", async (req, res) => {
    try {
        const { subject, topic, format, language, year } = req.body;

        if (!topic) {
            return res.status(400).json({
                error: "Please enter a topic."
            });
        }

        const notes = await askAI(
            `Create accurate college study notes.
            Subject: ${subject}
            Topic: ${topic}
            Year: ${year}
            Format: ${format}
            Language: ${language}
            Include headings, definitions and examples.`
        );

        res.json({ notes });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Quiz Generator
app.post("/api/quiz", async (req, res) => {
    try {
        const { subject, topic, difficulty, count } = req.body;

        const result = await askAI(
            `Create ${count || 5} multiple choice questions.
            Subject: ${subject}
            Topic: ${topic}
            Difficulty: ${difficulty || "Medium"}.

            Return only JSON in this format:
            {
              "questions": [
                {
                  "question": "Question",
                  "options": ["A", "B", "C", "D"],
                  "correctIndex": 0
                }
              ]
            }`
        );

        const cleaned = result
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        const data = JSON.parse(cleaned);

        res.json(data);

    } catch (error) {
        res.status(500).json({
            error: "Quiz generation failed: " + error.message
        });
    }
});

// AI Code Error Analysis
app.post("/api/code/analyze", async (req, res) => {
    try {
        const { language, code } = req.body;

        if (!language || !code) {
            return res.status(400).json({
                error: "Language and code are required."
            });
        }

        const analysis = await askAI(
            `Analyze this ${language} code.
            Find syntax errors, logic errors and possible bugs.
            Explain every issue and suggest corrections.
            Do not claim that you executed the code.

            CODE:
            ${code}`
        );

        res.json({
            hasErrors: !/no errors|no issues|looks correct/i.test(analysis),
            analysis: analysis
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Campus Learn backend running on port ${PORT}`);
});