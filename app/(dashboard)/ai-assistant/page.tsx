"use client";
import { useEffect, useRef, useState } from "react";
import { Bot, Send, User, Sparkles, Wrench, FileText, Package, Building2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { AIMessage } from "@/lib/types";

const QUICK_PROMPTS = [
  { icon: Wrench, text: "What maintenance should I prioritize this month?" },
  { icon: Building2, text: "Review my property portfolio and suggest optimizations" },
  { icon: Package, text: "Help me create a home inventory checklist" },
  { icon: FileText, text: "Which documents need to be renewed soon?" },
  { icon: Sparkles, text: "What are best practices for managing household staff?" },
];

function MessageBubble({ message }: { message: AIMessage & { streaming?: boolean } }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? "bg-stone-800" : "bg-amber-100"
      }`}>
        {isUser ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-amber-700" />}
      </div>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
        isUser
          ? "bg-stone-800 text-white rounded-tr-sm"
          : "bg-white border border-stone-200 text-stone-800 rounded-tl-sm"
      }`}>
        <div className="whitespace-pre-wrap leading-relaxed">
          {message.content}
          {message.streaming && (
            <span className="inline-block w-1.5 h-4 bg-current animate-pulse ml-0.5 align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<(AIMessage & { streaming?: boolean })[]>([
    {
      role: "assistant",
      content: "Hello! I'm your EstateHub AI assistant. I have access to your property portfolio, assets, and maintenance schedule. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMessage: AIMessage = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    // Add empty assistant message for streaming
    const assistantIdx = newMessages.length;
    setMessages(prev => [...prev, { role: "assistant", content: "", streaming: true }]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                accumulated += parsed.text;
                setMessages(prev => {
                  const updated = [...prev];
                  updated[assistantIdx] = { role: "assistant", content: accumulated, streaming: true };
                  return updated;
                });
              }
            } catch {}
          }
        }
      }

      setMessages(prev => {
        const updated = [...prev];
        updated[assistantIdx] = { role: "assistant", content: accumulated, streaming: false };
        return updated;
      });
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => {
        const updated = [...prev];
        updated[assistantIdx] = {
          role: "assistant",
          content: "I apologize, I encountered an error. Please try again.",
          streaming: false,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <PageHeader
        title="AI Assistant"
        description="Your intelligent household management advisor powered by Claude"
        icon={Bot}
      />

      <div className="flex-1 overflow-hidden flex flex-col bg-white rounded-2xl border border-stone-200 shadow-sm">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.map((msg, i) => (
            <MessageBubble key={i} message={msg} />
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts - only show before first user message */}
        {messages.length === 1 && (
          <div className="px-6 pb-4">
            <p className="text-xs text-stone-400 mb-3 font-medium">QUICK ACTIONS</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  onClick={() => sendMessage(text)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-full text-xs text-stone-700 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5 text-stone-400" />
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-stone-100 p-4">
          <div className="flex gap-3 items-end">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder="Ask about your properties, assets, maintenance, or anything else..."
              rows={1}
              className="flex-1 resize-none px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 placeholder-stone-400 max-h-32 overflow-auto disabled:opacity-50"
              style={{ minHeight: "48px" }}
            />
            <Button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="h-12 w-12 p-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-stone-400 mt-2">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}
