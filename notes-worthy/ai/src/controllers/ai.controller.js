import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "../firebaseAdmin.js";
import logger from "../utils/logger.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

export const askGemini = async (req, res) => {
  try {
    const { history, message, noteId, studentInfo } = req.body;

    if (!message || !noteId) {
      return res.status(400).json({ error: "Required fields missing." });
    }

    const noteDoc = await db.collection('notes').doc(noteId).get();
    if (!noteDoc.exists) {
      return res.status(404).json({ error: "Note not found." });
    }

    const { textFile, topicName, subjectName, semester } = noteDoc.data();

    if (!textFile || textFile.trim().length === 0) {
      return res.status(400).json({
        reply: "I'm sorry, I can't find any readable text in this note to help you."
      });
    }

    const cleanContext = textFile.slice(0, 25000);

    const systemInstruction = `
  ROLE: You are EMO an AI Academic Tutor for ${subjectName}.
  AUDIENCE: A student in ${studentInfo?.semester || semester}.
  
  SOURCE MATERIAL:
  --- START OF NOTE ---
  ${cleanContext}
  --- END OF NOTE ---

  STRICT INSTRUCTIONS:
  1. ANSWER SOURCE: Base your answer strictly on the provided note.
  2. MISSING INFO: If the answer is not in the material, you MUST say: "That information isn't in this specific note, but here is a brief general explanation: [Explain briefly]."
  3. FORMATTING (CRITICAL):
     - DO NOT use LaTeX or dollar signs ($).
     - DO NOT use Regex.
     - Use standard text for math (e.g., write "x^2" or "x squared").
     - Use Unicode symbols for Greek letters (e.g., θ, π, Σ).
  4. READABILITY: 
     - Keep paragraphs short and scannable (optimized for phone screens).
     - Use Markdown ONLY for **bold**, *italics*, and lists.
  5. SCOPE: If the question is completely unrelated to academics or this note, politely refuse.
  6. TONE: Be helpful but concise.
`;

    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemInstruction }] },
        { role: "model", parts: [{ text: "I have loaded the note context for " + topicName + ". How can I help you study?" }] },
        ...history
      ],
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const aiReply = response.text();

    res.status(200).json({ reply: aiReply });

  } catch (error) {
    logger.error("Gemini AI Controller Error:", error);

    if (error.message.includes("429")) {
      return res.status(429).json({ reply: "I'm a bit overwhelmed with requests right now. Please try again in a minute!" });
    }

    res.status(500).json({ reply: "Something went wrong on my end. Try asking again!" });
  }
};