import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles, Send, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { ProductReadinessReport } from "@/lib/ar/readiness";

interface AiProductAssistantProps {
  product: any | null;
  readiness: ProductReadinessReport | null;
  attentionCount: number;
  onConfirmAction?: (action: "enable_live" | "enable_ai" | "publish") => Promise<void>;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Check why live try-on is or isn't ready",
  "How can I improve alignment?",
  "What setup steps are missing?",
  "Help me embed this on Shopify",
];

export function AiProductAssistant({
  product,
  readiness,
  attentionCount,
  onConfirmAction,
}: AiProductAssistantProps) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: "enable_live" | "enable_ai" | "publish";
    label: string;
  } | null>(null);

  const buildLocalDiagnostic = (prompt: string): string => {
    if (!product || !readiness) {
      return `Select a product on the left to inspect its readiness and configuration. Currently ${attentionCount} product(s) need attention.`;
    }
    const lower = prompt.toLowerCase();
    if (lower.includes("shopify") || lower.includes("widget") || lower.includes("embed")) {
      return `To add "${product.product_name}" to your store, open Store Integration for Shopify OAuth sync, or copy the product's <script> snippet from Embed & Share.`;
    }
    if (readiness.missingRequirements.length === 0) {
      return `"${product.product_name}" has a ${readiness.score}/100 readiness score. AI Photo Try-On is ${readiness.aiStatus} and Live 2D Camera is ${readiness.liveStatus}.`;
    }
    return `"${product.product_name}" is at ${readiness.score}/100 readiness. Missing or needing attention: ${readiness.missingRequirements.join("; ")}.`;
  };

  const askAssistant = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    const nextMsgs: ChatMsg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMsgs);
    setBusy(true);
    setPendingAction(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setMessages([...nextMsgs, { role: "assistant", content: buildLocalDiagnostic(trimmed) }]);
        return;
      }

      const productContext = product && readiness
        ? {
            productName: product.product_name,
            category: readiness.category,
            subtype: readiness.subtype ?? null,
            readinessScore: readiness.score,
            status: readiness.status,
            aiStatus: readiness.aiStatus,
            liveStatus: readiness.liveStatus,
            missingRequirements: readiness.missingRequirements,
            catalogAttentionCount: attentionCount,
          }
        : { catalogAttentionCount: attentionCount };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messages: nextMsgs.map((m, i) => ({
            id: `m-${i}`,
            role: m.role,
            parts: [{ type: "text", text: m.content }],
          })),
          productContext,
        }),
      });

      if (!res.ok || !res.body) {
        setMessages([...nextMsgs, { role: "assistant", content: buildLocalDiagnostic(trimmed) }]);
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split("\n")) {
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;
            try {
              const parsed = JSON.parse(jsonStr);
              if (parsed.type === "text-delta" && typeof parsed.delta === "string") {
                reply += parsed.delta;
              }
            } catch {
              // Ignore non-JSON SSE control frames
            }
          }
        }
        setMessages([
          ...nextMsgs,
          { role: "assistant", content: reply.trim() || buildLocalDiagnostic(trimmed) },
        ]);
      }

      // Suggest confirmation-gated config action when relevant
      if (readiness && onConfirmAction) {
        if (readiness.liveStatus === "disabled" && readiness.category !== "furniture") {
          setPendingAction({ type: "enable_live", label: "Enable Live 2D Camera for this product?" });
        } else if (readiness.aiStatus === "disabled") {
          setPendingAction({ type: "enable_ai", label: "Enable AI Photo Try-On for this product?" });
        } else if (product?.is_public === false) {
          setPendingAction({ type: "publish", label: "Publish this product to your storefront?" });
        }
      }
    } catch {
      setMessages([...nextMsgs, { role: "assistant", content: buildLocalDiagnostic(trimmed) }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
      <div className="border-b border-[#E4E4E7] px-4 py-3 flex items-center justify-between bg-[#FAFAFA]">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-[#155EEF]" />
          <span className="text-[12.5px] font-semibold text-[#09090B]">Easibie AI Assistant</span>
        </div>
        {product && (
          <span className="text-[10.5px] text-[#71717A] truncate max-w-[140px]">
            {product.product_name}
          </span>
        )}
      </div>

      <div className="p-3.5 space-y-3 max-h-[300px] overflow-y-auto">
        {messages.length === 0 ? (
          <div className="space-y-2">
            <p className="text-[12px] text-[#71717A] m-0">
              Ask about product readiness, sizing, or store integration:
            </p>
            <div className="flex flex-col gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => askAssistant(s)}
                  className="text-left rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-[11.5px] text-[#09090B] hover:border-[#155EEF] hover:bg-white transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-lg px-3 py-2 text-[12px] leading-relaxed ${
                m.role === "user"
                  ? "bg-[#155EEF] text-white ml-6"
                  : "bg-[#F4F4F5] text-[#09090B] mr-4"
              }`}
            >
              {m.content}
            </div>
          ))
        )}

        {pendingAction && onConfirmAction && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-2.5 text-[11.5px] text-[#09090B]">
            <div className="font-medium">{pendingAction.label}</div>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onConfirmAction(pendingAction.type);
                  setPendingAction(null);
                }}
                className="inline-flex items-center gap-1 rounded-md bg-[#155EEF] px-2.5 py-1 text-[11px] font-medium text-white"
              >
                <CheckCircle2 size={11} /> Confirm
              </button>
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] text-[#52525B]"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {readiness?.recommendedAction && (
          <button
            type="button"
            onClick={() => navigate({ to: readiness.recommendedAction!.to })}
            className="w-full flex items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[11.5px] font-medium text-[#155EEF] hover:bg-white"
          >
            <span>{readiness.recommendedAction.label}</span>
            <ArrowRight size={13} />
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          askAssistant(input);
        }}
        className="border-t border-[#E4E4E7] p-2 flex items-center gap-1.5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Easibie AI…"
          className="flex-1 bg-transparent px-2 py-1 text-[12px] text-[#09090B] placeholder:text-[#A1A1AA] outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Send message"
          className="flex h-7 w-7 items-center justify-center rounded-md bg-[#09090B] text-white disabled:opacity-40"
        >
          {busy ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
        </button>
      </form>
    </div>
  );
}
