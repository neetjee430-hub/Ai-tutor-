import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Setup multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Gemini (lazy loading)
let client: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured. Please add it in the Secrets panel.");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

async function startServer() {
  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API routes
  app.post("/api/solve", upload.single("image"), async (req: express.Request, res: express.Response) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "No image uploaded" });
      }

      console.log("Analyzing image with Gemini Vision...");
      
      const imageParts = {
        inlineData: {
          data: file.buffer.toString("base64"),
          mimeType: file.mimetype,
        },
      };

      const prompt = `
You are a professional Grade 12 Math & Science teacher following the NCERT (Indian Board) curriculum. 
Analyze the uploaded image of a question.

YOUR MISSION: Provide a formal, step-by-step solution that would get full marks in a Board Exam.

STRICT RULES:
1. NO SHORTCUTS: Do not use competitive exam tricks, shortcuts, or summary answers.
2. STEP-MARKING FORMAT: You must show exactly how a student should write this in their answer sheet:
   - CONCEPT/FORMULA: State the theorem or formula from the textbook being used.
   - GIVEN: List all provided values.
   - CALCULATIONS: Show every single intermediate step. Do not skip logic.
   - REASONING: Explain why you are performing a specific step if it's not obvious.
   - FINAL ANSWER: State the final result clearly with units.
3. QUALITY: Use clean Markdown formatting. Use LaTeX for math symbols (e.g. use $x^2$ or [equation blocks]).
4. ACCURACY: If the image contains multiple questions, focus on the clearly legible one, or provide a brief overview for all if they are short.

Output the solution in Markdown.
`;

      let result;
      try {
        result = await getGeminiClient().models.generateContent({
          model: "gemini-1.5-flash",
          contents: [{ role: "user", parts: [{ text: prompt }, imageParts] }],
        });
      } catch (geminiError: any) {
        console.error("Gemini Vision Error:", geminiError.message);
        throw new Error(`AI analysis failed: ${geminiError.message}`);
      }
      
      const solution = result.candidates?.[0]?.content?.parts?.[0]?.text || "No solution generated.";

      res.json({
        text: "Image analyzed by Gemini Vision",
        solution: solution,
      });
    } catch (error: any) {
      console.error("Error in /api/solve:", error.message);
      res.status(500).json({ 
        error: "Failed to process question", 
        details: error.message 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
