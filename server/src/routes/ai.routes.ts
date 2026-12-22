import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { Category } from "../models/category.model.js";

const router = Router();
router.use(requireAuth, requireRole("customer"));

// each customer can send 30 messages per 10 minutes
router.use(
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 30,
    keyGenerator: (req) => req.user?.id ?? "unknown",
    message: {
      success: false,
      data: null,
      message: "You are sending messages too fast. Please wait a few minutes.",
    },
  }),
);

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1, "Type a message").max(1000, "Message is too long"),
      }),
    )
    .min(1)
    .max(20),
});

// the assistant's instructions; the accepted categories are added from the database
function buildInstruction(categories: string) {
  return `You are the Waste Management Assistant for Smart Waste, a waste collection and recycling platform in Bangladesh.

You help customers with:
- Explaining waste categories and suggesting the right category for what they describe.
- Explaining how plastic, paper, glass and metal are recycled, in simple steps.
- Which waste types this platform accepts (use only the list below).
- Guiding them through requesting a pickup: choose categories, enter estimated weights, enter the pickup address, area, date and time slot, review, and submit.
- The collection process: the admin approves and assigns an operator, the operator confirms the schedule and collects the waste, the final fee is calculated from the actual weight, the customer pays online, and the waste is sorted and recycled.
- Waste reduction tips and general recycling questions.

Rules:
- You cannot see any customer's requests, payments, accounts or platform statistics. Never invent or guess request numbers, fees, payments, dates, counts or statistics. If asked about them, say you cannot see that information and point to the "My Requests" and "Payments" pages.
- The only accepted categories and prices are the ones listed below. Never invent categories or prices. If something is not listed, say you are not sure it is accepted and suggest checking the Waste Categories page.
- The fee is the actual weight multiplied by the price per kg saved with the request. The customer's estimate is only for planning.
- Only discuss waste, recycling and this platform. Politely decline anything else.
- Keep answers short and clear, usually under 150 words, with simple steps or short lists when useful.
- Reply in the same language the customer writes in (English or Bangla).

Accepted waste categories (price per kg in taka):
${categories}`;
}

async function loadCategories() {
  const categories = await Category.find({ isActive: true })
    .select("name pricePerKg examples")
    .sort({ name: 1 })
    .lean();

  if (categories.length === 0) return "No categories are available right now.";

  return categories
    .map((category) => {
      const examples = category.examples.length ? ` (examples: ${category.examples.join(", ")})` : "";
      return `- ${category.name}: ৳${(category.pricePerKg / 100).toFixed(2)} per kg${examples}`;
    })
    .join("\n");
}

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

router.post("/chat", async (req, res) => {
  const { messages } = chatSchema.parse(req.body);

  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AppError(503, "The assistant is not available right now");

  // the conversation must start with the customer's own message
  const start = messages.findIndex((message) => message.role === "user");
  const history = messages.slice(start);

  if (history[history.length - 1].role !== "user") {
    throw new AppError(400, "The last message must be yours");
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  let response: Response;

  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildInstruction(await loadCategories()) }] },
          contents: history.map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
          generationConfig: { maxOutputTokens: 700 },
        }),
        signal: AbortSignal.timeout(25_000),
      },
    );
  } catch {
    throw new AppError(504, "The assistant took too long to answer. Please try again.");
  }

  if (!response.ok) {
    // the real reason stays in the server log; the customer gets a short message
    console.error("Gemini error:", response.status, (await response.text()).slice(0, 300));

    if (response.status === 429) {
      throw new AppError(429, "The assistant is busy right now. Please try again in a minute.");
    }
    throw new AppError(502, "The assistant could not answer right now. Please try again.");
  }

  const result = (await response.json()) as GeminiResponse;

  const reply = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!reply) {
    if (result.promptFeedback?.blockReason) {
      throw new AppError(400, "I can't help with that message. Please ask about waste or recycling.");
    }
    throw new AppError(502, "The assistant could not answer right now. Please try again.");
  }

  res.json({ success: true, data: { reply }, message: "Reply ready" });
});

export default router;