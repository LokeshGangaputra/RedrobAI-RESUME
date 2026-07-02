import React, { useState } from "react";
import { Cpu, Send, Loader2, Sparkles, User, Database } from "lucide-react";
import { CopilotMessage } from "../types";

interface CopilotViewProps {
  userRole?: string;
}

export const CopilotView: React.FC<CopilotViewProps> = ({ userRole = "Super Admin" }) => {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: "1",
      sender: "ai",
      text: "Hello! I am Redrob Copilot. Ask me about candidate skills, experience levels, or let's find matching talent with low recruitment friction.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestedQuestions = [
    "Find candidates with advanced NLP background",
    "Who are the top developers with low notice period?",
    "Explain candidate CAND_0000001 signals"
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    const userMsg: CopilotMessage = {
      id: String(messages.length + 1),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "X-User-Role": userRole
        },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });
      if (!res.ok) throw new Error("Problem from copilot api");
      const data = await res.json();
      
      const aiMsg: CopilotMessage = {
        id: String(messages.length + 2),
        sender: "ai",
        text: data.text || "No response received.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const aiErr: CopilotMessage = {
        id: String(messages.length + 2),
        sender: "ai",
        text: "I couldn't contact the server. Please verify your GEMINI_API_KEY inside the Secrets menu.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiErr]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      
      {/* Visual Hub info card */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
            <Cpu className="h-3 w-3" />
            <span>Recruiter Companion</span>
          </div>
          <h3 className="font-sans text-lg font-bold text-gray-950">
            Talent DNA Analytics Copilot
          </h3>
          <p className="text-xs text-gray-500">
            Prompt the copilot to interrogate the challenge indexing system. Drill down into candidate profiles, certifications, or languages verifications.
          </p>
        </div>

        {/* Suggest buttons */}
        <div className="flex flex-wrap gap-2 pt-1.5">
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              disabled={loading}
              className="rounded-xl border border-gray-200 bg-slate-50 text-gray-700 text-[11px] px-3 py-1.5 hover:bg-slate-100 hover:text-black font-medium transition-all cursor-pointer select-none disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat logs card */}
      <div className="rounded-3xl border border-gray-200 bg-white h-[450px] flex flex-col justify-between overflow-hidden shadow-sm">
        
        {/* Messages Logs list */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/20">
          {messages.map((m) => {
            const isUser = m.sender === "user";
            return (
              <div 
                key={m.id}
                className={`flex items-start gap-3 max-w-[80%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Visual Avatar */}
                <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center font-bold text-[10px] uppercase border ${
                  isUser ? "bg-slate-800 text-white border-slate-900" : "bg-indigo-50 text-indigo-700 border-indigo-200"
                }`}>
                  {isUser ? <User className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
                </div>

                <div className={`rounded-2xl p-4 shadow-sm border text-xs space-y-1 text-justify ${
                  isUser 
                    ? "bg-slate-900 text-white border-slate-950" 
                    : "bg-white text-gray-800 border-gray-100"
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                  <span className="block text-[8px] opacity-60 font-mono text-right">{m.timestamp}</span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3 max-w-[80%] mr-auto">
              <div className="h-8 w-8 shrink-0 rounded-full flex items-center justify-center bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              </div>
              <div className="rounded-2xl p-4 bg-white text-gray-500 border border-gray-100 text-xs flex items-center space-x-1">
                <span>Investigating database metrics...</span>
              </div>
            </div>
          )}
        </div>

        {/* Action input footer bar */}
        <div className="p-4 border-t border-gray-100 bg-white">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              placeholder="Ask me something about the candidate pool..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 text-xs px-4 py-3 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-10 w-10 shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-500 tracking-tight text-white flex items-center justify-center shadow-md shadow-indigo-600/10 cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
