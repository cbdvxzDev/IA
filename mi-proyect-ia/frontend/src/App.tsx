import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "ai";
  text: string;
  id: number;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "¿Qué tienes en mente?", id: 0 },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text, id: Date.now() }]);
    setInput("");
    setLoading(true);

    const aiId = Date.now() + 1;
    setStreamingId(aiId);
    setMessages((prev) => [...prev, { role: "ai", text: "", id: aiId }]);

    const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

    try {
      const res = await fetch(
        `${apiUrl}/api/chat?message=${encodeURIComponent(text)}`
      );

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data:")) {
            let content = line.slice(5);

            if (content.trim() !== "[DONE]") {
              setMessages((prev) =>
                prev.map((m) => {
                  if (m.id !== aiId) return m;
                  return { ...m, text: m.text + content };
                })
              );
            }
          }
        }
      }
    } catch (error) {
      console.error("Error de conexión:", error);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiId
            ? { ...m, text: "Error en la comunicación con el servidor." }
            : m
        )
      );
    } finally {
      setLoading(false);
      setStreamingId(null);
    }
  };

  return (
    <>
      <div className="layout">
        <div className="window">
          <div className="header">
            <div className="title">SPRING AI WEB</div>
            <div style={{ fontSize: "10px", opacity: 0.5 }}>Docker · Ollama · Qwen2</div>
          </div>

          <div className="chat">
            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.role}`}>
                {m.text === "" && m.id === streamingId ? (
                  <span className="dots">
                    <span>.</span><span>.</span><span>.</span>
                  </span>
                ) : (
                  <>
                    {m.text}
                    {m.id === streamingId && <span className="cursor">▋</span>}
                  </>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="input-wrapper">
            <div className="input-field">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Introducir comando..."
              />
              <button
                className="btn"
                onClick={sendMessage}
                disabled={!input.trim() || loading}
              >
                {loading ? "..." : "Ejecutar"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #050505;
          --accent: #ff0055;
          --glass: rgba(20, 20, 20, 0.7);
          --border: rgba(255, 255, 255, 0.08);
          --text: #94a3b8;
        }

        body {
          background-color: var(--bg);
          background-image:
            radial-gradient(circle at 50% -20%, #1e1b4b 0%, transparent 50%),
            radial-gradient(circle at 0% 100%, #0f172a 0%, transparent 30%);
          color: var(--text);
          font-family: 'JetBrains Mono', monospace;
          height: 100vh;
          overflow: hidden;
        }

        .layout {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          padding: 40px;
        }

        .window {
          width: 100%;
          max-width: 1000px;
          height: 85vh;
          background: var(--glass);
          backdrop-filter: blur(20px);
          border: 1px solid var(--border);
          border-radius: 24px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          position: relative;
          overflow: hidden;
        }

        .header {
          padding: 20px 30px;
          border-bottom: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255,255,255,0.02);
        }

        .title {
          font-size: 10px;
          letter-spacing: 4px;
          font-weight: 500;
          color: var(--accent);
          text-transform: uppercase;
        }

        .chat {
          flex: 1;
          overflow-y: auto;
          padding: 40px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .msg {
          max-width: 80%;
          padding: 16px 20px;
          font-size: 13px;
          line-height: 1.6;
          white-space: pre-wrap;
          word-wrap: break-word;
        }

        .msg.ai {
          align-self: flex-start;
          color: #cbd5e1;
          border-left: 1px solid var(--accent);
          background: linear-gradient(90deg, rgba(255,0,85,0.03) 0%, transparent 100%);
        }

        .msg.user {
          align-self: flex-end;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border);
          border-radius: 16px 16px 0 16px;
          color: var(--accent);
        }

        .cursor {
          display: inline-block;
          animation: blink 1s infinite;
          color: var(--accent);
          margin-left: 2px;
        }

        .dots span {
          display: inline-block;
          color: var(--accent);
          animation: bounce 1.2s infinite;
          font-size: 20px;
        }
        .dots span:nth-child(2) { animation-delay: 0.2s; }
        .dots span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.3; }
          40% { transform: translateY(-6px); opacity: 1; }
        }

        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

        .input-wrapper { padding: 30px; background: rgba(0,0,0,0.2); }

        .input-field {
          display: flex;
          align-items: center;
          gap: 15px;
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          padding: 10px 20px;
          border-radius: 14px;
        }

        input {
          flex: 1;
          background: transparent;
          border: none;
          color: #f1f5f9;
          outline: none;
          font-family: inherit;
          font-size: 14px;
        }

        .btn {
          background: transparent;
          border: 1px solid var(--accent);
          color: var(--accent);
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-family: inherit;
          font-size: 10px;
          font-weight: bold;
          text-transform: uppercase;
        }

        .btn:hover:not(:disabled) {
          background: var(--accent);
          color: white;
          box-shadow: 0 0 15px var(--accent);
        }

        .btn:disabled {
          border-color: var(--border);
          color: var(--border);
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .layout { padding: 0; }
          .window { height: 100vh; border-radius: 0; border: none; }
          .msg { max-width: 85%; }
        }
      `}</style>
    </>
  );
}