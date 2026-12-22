"use client";

import { Bot, RotateCcw, Send, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type Message = { id: number; role: "user" | "assistant"; content: string };

const MAX_LENGTH = 1000;

const GREETING: Message = {
  id: 0,
  role: "assistant",
  content:
    "Hi! I'm your waste management assistant. I can explain our waste categories, how recycling works, how to request a pickup, and give waste reduction tips. What would you like to know?",
};

const SUGGESTIONS = [
  "Which waste do you accept?",
  "How is plastic recycled?",
  "How do I request a pickup?",
  "How can I reduce my waste?",
];

// the replies use simple markdown: **bold**, bullet lists and numbered lists
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={index}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}

type ListState = { ordered: boolean; items: string[] };

function RichText({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];

  const emit = (list: ListState) => {
    const Tag = list.ordered ? "ol" : "ul";

    blocks.push(
      <Tag
        key={blocks.length}
        className={cn("my-2 space-y-1 pl-5", list.ordered ? "list-decimal" : "list-disc")}
      >
        {list.items.map((item, index) => (
          <li key={index}>{inline(item)}</li>
        ))}
      </Tag>,
    );
  };

  let current: ListState | null = null;

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const match = line.match(/^([*-]|\d+\.)\s+(.*)$/);

    if (match) {
      const ordered = /\d/.test(match[1]);

      if (current && current.ordered !== ordered) {
        emit(current);
        current = null;
      }

      current ??= { ordered, items: [] };
      current.items.push(match[2]);
      continue;
    }

    if (current) {
      emit(current);
      current = null;
    }

    if (line) {
      blocks.push(
        <p key={blocks.length} className="my-1">
          {inline(line)}
        </p>,
      );
    }
  }

  if (current) emit(current);

  return <>{blocks}</>;
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  // keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, error]);

  async function ask(history: Message[]) {
    setLoading(true);
    setError("");

    try {
      // the greeting is not part of the conversation, and only the latest 20 messages are sent
      const payload = history
        .filter((message) => message.id !== 0)
        .slice(-20)
        .map(({ role, content }) => ({ role, content }));

      const result = await api<{ reply: string }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ messages: payload }),
      });

      setMessages([...history, { id: nextId.current++, role: "assistant", content: result.reply }]);
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "The assistant could not answer right now.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const history = [...messages, { id: nextId.current++, role: "user" as const, content }];

    setMessages(history);
    setInput("");
    ask(history);
  }

  function newChat() {
    setMessages([GREETING]);
    setInput("");
    setError("");
  }

  const onlyGreeting = messages.length === 1;

  return (
    <div className="mx-auto flex h-[calc(100dvh-8.5rem)] min-h-[28rem] max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">AI Assistant</h1>
          <p className="text-sm text-muted-foreground">
            Ask about waste categories, recycling and how pickups work.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={newChat} disabled={loading || onlyGreeting}>
          <RotateCcw className="size-4" />
          New chat
        </Button>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {messages.map((message) => {
            const mine = message.role === "user";

            return (
              <div key={message.id} className={cn("flex gap-3", mine && "flex-row-reverse")}>
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    mine ? "bg-muted text-foreground" : "bg-primary text-primary-foreground",
                  )}
                >
                  {mine ? <User className="size-4" /> : <Bot className="size-4" />}
                </span>

                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                    mine ? "rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm bg-muted",
                  )}
                >
                  {mine ? (
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  ) : (
                    <RichText text={message.content} />
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bot className="size-4" />
              </span>
              <div
                className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3"
                role="status"
                aria-label="The assistant is typing"
              >
                <span className="size-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.3s]" />
                <span className="size-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.15s]" />
                <span className="size-2 animate-bounce rounded-full bg-muted-foreground/60" />
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <p className="flex-1">{error}</p>
              <Button size="sm" variant="outline" onClick={() => ask(messages)} disabled={loading}>
                Try again
              </Button>
            </div>
          )}

          {onlyGreeting && !loading && (
            <div className="flex flex-wrap gap-2 pt-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-full border bg-background px-3 py-1.5 text-sm transition-colors hover:bg-accent"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
          className="border-t bg-card p-3"
        >
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }}
              maxLength={MAX_LENGTH}
              rows={2}
              placeholder="Ask about waste or recycling..."
              aria-label="Your message"
              className="min-h-0 resize-none"
            />
            <Button type="submit" size="icon" disabled={loading || input.trim() === ""} aria-label="Send">
              <Send className="size-4" />
            </Button>
          </div>

          <div className="mt-2 flex justify-between gap-3 text-xs text-muted-foreground">
            <p>
              General guidance only. The assistant cannot see your requests or payments.
            </p>
            {input.length > MAX_LENGTH * 0.8 && (
              <p>
                {input.length}/{MAX_LENGTH}
              </p>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}