import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Trash2, ShieldAlert, Sparkles, MessageSquare, Terminal } from 'lucide-react';
import { ChatMessage } from '../types';

export default function ChatBot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Hello! I am the Sanitas AI Assistant, here to guide you regarding inpatient/outpatient services, volunteer opportunities, and medical FAQ files. How can I support your healthcare journey today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.text,
          history: messages.map(m => ({ role: m.role, text: m.text }))
        }),
      });

      const data = await response.json();
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'model',
        text: "My apologies. Connection is unstable at this moment. For active emergencies, dial 911 or visit our local sanitas clinic front desk.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: "Hello! I am the Sanitas AI Assistant, here to guide you regarding inpatient/outpatient services, volunteer opportunities, and medical FAQ files. How can I support your healthcare journey today?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div id="faq_chatbot_widget" className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl flex flex-col h-[550px] overflow-hidden transition-all duration-300">
      {/* Bot Header */}
      <div className="bg-zinc-950 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-zinc-100">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-600/10 dark:bg-emerald-500/20 rounded-xl text-emerald-400">
            <Bot className="w-5 h-5 shrink-0" />
          </div>
          <div>
            <h3 className="text-sm font-sans font-bold flex items-center gap-1.5 leading-none">
              Sanitas AI Companion
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">Gemini 3.5 Assistant</span>
          </div>
        </div>
        <button
          onClick={clearChat}
          id="btn_clear_chat"
          title="Reset conversation log"
          className="p-1 px-2.5 rounded-lg border border-zinc-850 bg-zinc-900 hover:bg-zinc-850 text-xs text-zinc-400 hover:text-zinc-200 hover:border-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Reset Chat
        </button>
      </div>

      {/* Messages Window */}
      <div id="chat_messages_window" className="flex-1 p-4 overflow-y-auto space-y-4 bg-zinc-55/30 dark:bg-zinc-950/20 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
        {messages.map((m) => {
          const isModel = m.role === 'model';
          return (
            <div
              key={m.id}
              className={`flex flex-col max-w-[85%] ${isModel ? 'mr-auto items-start' : 'ml-auto items-end'}`}
            >
              <div className="flex items-center gap-1 text-[10px] shrink-0 font-mono text-zinc-400 mb-1 ml-1">
                {isModel ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> SANITAS INTEL
                  </span>
                ) : (
                  <span className="uppercase font-semibold text-zinc-400">PATIENT GUEST</span>
                )}
                <span>•</span>
                <span>{m.timestamp}</span>
              </div>
              <div
                className={`p-3.5 rounded-2xl text-sm leading-relaxed border ${
                  isModel
                    ? 'bg-zinc-50 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-850 text-zinc-800 dark:text-zinc-200 rounded-tl-none font-sans'
                    : 'bg-emerald-600 text-white border-emerald-700 dark:border-emerald-500 rounded-tr-none font-medium'
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex flex-col mr-auto max-w-[80%]">
            <span className="text-[10px] font-mono text-zinc-400 mb-1 ml-1 uppercase tracking-widest">
              ASSISTANT IS THINKING...
            </span>
            <div className="p-4 rounded-2xl rounded-tl-none bg-zinc-100 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 flex items-center gap-3">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Parsing queries...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Recommended Tags */}
      <div className="px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/20 flex flex-wrap gap-2">
        <button
          onClick={() => setInput("How old do I need to be to volunteer at Sanitas?")}
          className="text-[11px] font-medium bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-1 rounded-full text-zinc-600 dark:text-zinc-400 cursor-pointer"
        >
          Volunteer Age Limit?
        </button>
        <button
          onClick={() => setInput("How is patient personal information secure?")}
          className="text-[11px] font-medium bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-1 rounded-full text-zinc-600 dark:text-zinc-400 cursor-pointer"
        >
          Data Encryption Info?
        </button>
        <button
          onClick={() => setInput("Can I register outpatient checkups?")}
          className="text-[11px] font-medium bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 px-3 py-1 rounded-full text-zinc-600 dark:text-zinc-400 cursor-pointer"
        >
          Clinical bookings?
        </button>
      </div>

      {/* Input bar */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center gap-2">
        <input
          type="text"
          id="chat_input_text"
          disabled={loading}
          placeholder="Ask a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
        />
        <button
          type="submit"
          id="chat_btn_send"
          disabled={loading || !input.trim()}
          className="p-3 bg-emerald-600 hover:bg-emerald-500 hover:scale-105 active:scale-95 text-white rounded-xl transition-all disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* PII Shield status line */}
      <div className="bg-zinc-50 dark:bg-zinc-950 px-4 py-1.5 border-t border-zinc-100 dark:border-zinc-900 text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 select-none font-mono">
        <Terminal className="w-3.5 h-3.5" />
        SECURE CHAT LINK: AES PIPELINE COMPLIANT
      </div>
    </div>
  );
}
