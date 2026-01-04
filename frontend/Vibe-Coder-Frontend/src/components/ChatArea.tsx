import { useState, useRef, useEffect } from "react";
import { ArrowUp, Loader2, Sparkles } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  text: string;
}

interface ChatAreaProps {
  onGenerated?: (files: any) => void;
}

export function ChatArea({ onGenerated }: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);
    setInput("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userText }),
      });

      if (!res.ok) throw new Error("Generation failed");

      const data = await res.json();

      if (data.files) {
        onGenerated?.(data.files);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: "I've crafted that for you. Check out the preview on the right! 🎨" },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col relative bg-zinc-950 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[20%] w-[50%] h-[50%] bg-purple-500/10 blur-[100px] rounded-full" />
        <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-blue-500/10 blur-[100px] rounded-full" />
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-32 z-10" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-50">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center animate-pulse">
              <Sparkles className="text-white/20" size={32} />
            </div>
            <p className="text-zinc-500 text-sm">Start your vibe coding session...</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-4 ${m.role === "user" ? "justify-end" : "justify-start"
              }`}
          >
            <div
              className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${m.role === "assistant"
                  ? "bg-white/5 text-zinc-100 border border-white/10 rounded-tl-none"
                  : "bg-primary text-primary-foreground rounded-tr-none shadow-[0_0_15px_rgba(124,58,237,0.3)]"
                }`}
            >
              {m.role === "assistant" && <Sparkles size={14} className="inline mb-0.5 mr-2 text-primary" />}
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/5 text-zinc-400 border border-white/10 px-5 py-4 rounded-2xl rounded-tl-none flex items-center gap-3">
              <Loader2 className="animate-spin text-primary" size={16} />
              <span className="text-sm">Creating your masterpiece...</span>
            </div>
          </div>
        )}
      </div>

      <div
        className="absolute bottom-6 left-0 right-0 px-6 z-20"
      >
        <form onSubmit={handleSubmit} className="relative mx-auto max-w-2xl">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full opacity-30 group-hover:opacity-100 transition duration-1000 blur"></div>
            <div className="relative flex items-center gap-2 bg-zinc-900 rounded-full border border-white/10 p-2 pl-5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your app vibe..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-zinc-200 placeholder:text-zinc-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className={`p-2.5 rounded-full transition-all duration-300 ${input.trim()
                    ? "bg-primary text-white shadow-[0_0_20px_rgba(124,58,237,0.5)] hover:scale-105"
                    : "bg-white/10 text-zinc-500 cursor-not-allowed"
                  }`}
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
