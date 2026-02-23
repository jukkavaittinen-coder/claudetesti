import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getAuthUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { messages } = await req.json();

    const db = getDb();
    const properties = db.prepare("SELECT name, type, city, state FROM properties").all();
    const assets = db.prepare("SELECT name, category, condition FROM assets").all();
    const pendingTasks = db.prepare(
      "SELECT title, priority, scheduled_date FROM maintenance_tasks WHERE status IN ('scheduled','overdue') LIMIT 10"
    ).all();

    const systemContext = `You are an AI assistant for EstateHub, a premium household and asset management platform.

Current portfolio summary:
- Properties: ${JSON.stringify(properties)}
- Assets (sample): ${JSON.stringify(assets.slice(0, 10))}
- Pending maintenance: ${JSON.stringify(pendingTasks)}

You help with:
- Property and asset management advice
- Maintenance scheduling recommendations
- Insurance and documentation guidance
- Vendor selection and management
- Budget planning and cost optimization
- Renovation project planning

Be concise, practical, and professional. Focus on actionable insights.`;

    const stream = client.messages.stream({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      thinking: { type: "adaptive" },
      system: systemContext,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new NextResponse(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json({ error: "AI service error" }, { status: 500 });
  }
}
