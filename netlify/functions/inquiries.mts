import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../../db/index.js";
import { inquiries } from "../../db/schema.js";
import { desc } from "drizzle-orm";

const anthropic = new Anthropic();

export default async (req: Request): Promise<Response> => {
  if (req.method === "GET") {
    const all = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
    return Response.json(all);
  }

  if (req.method === "POST") {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return Response.json({ error: "name, email, and message are required" }, { status: 400 });
    }

    const aiMessage = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 512,
      system:
        "You are a helpful and friendly customer support assistant. Respond concisely and professionally to client inquiries.",
      messages: [{ role: "user", content: `Client name: ${name}\n\nInquiry: ${message}` }],
    });

    const aiResponse =
      aiMessage.content[0].type === "text" ? aiMessage.content[0].text : "Thank you for reaching out. We will get back to you shortly.";

    const [saved] = await db
      .insert(inquiries)
      .values({ name, email, message, aiResponse })
      .returning();

    return Response.json(saved, { status: 201 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/inquiries",
};
