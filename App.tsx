/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Brain, 
  Sparkles, 
  Code2, 
  Image as ImageIcon, 
  Send, 
  Terminal, 
  MessageSquare,
  Cpu,
  Layers,
  Zap,
  ChevronRight,
  Command
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

type Mode = 'analysis' | 'creativity' | 'technical' | 'visual';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  mode?: Mode;
  timestamp: Date;
}

const MODES = [
  { id: 'analysis', name: 'Logical Analysis', icon: Brain, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', description: 'Chain-of-thought reasoning and complex problem solving.' },
  { id: 'creativity', name: 'Creative Nuance', icon: Sparkles, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20', description: 'Advanced vocabulary and human-like emotional intelligence.' },
  { id: 'technical', name: 'Technical Expert', icon: Code2, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', description: 'High-quality, bug-free code and architectural design.' },
  { id: 'visual', name: 'Visual Architect', icon: ImageIcon, color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20', description: 'Detailed prompts for DALL-E and Midjourney.' },
] as const;

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [activeMode, setActiveMode] = useState<Mode>('analysis');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      mode: activeMode,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const systemInstructions = {
        analysis: "You are a master of logic and reasoning. Break down the user's problem into clear, logical steps using Chain-of-Thought methodology.",
        creativity: "You are a world-class creative writer. Use sophisticated vocabulary, metaphors, and deep emotional intelligence to respond.",
        technical: "You are an elite software engineer. Provide precise, high-quality code and technical explanations. Focus on best practices and efficiency.",
        visual: "You are a visual prompt engineer. Create highly detailed, artistic prompts for image generation models like Midjourney or DALL-E. Describe lighting, texture, camera settings, and mood."
      };

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: input,
        config: {
          systemInstruction: systemInstructions[activeMode],
          temperature: activeMode === 'creativity' ? 0.9 : 0.7,
        }
      });

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.text || "I encountered an error processing that request.",
        mode: activeMode,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "System error: Failed to synthesize response. Please check your connection.",
        timestamp: new Date(),
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-72 bg-[#0f0f12] border-r border-white/5 p-6 flex flex-col gap-8 z-50">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white">Orchestrator</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold">Hybrid Intelligence</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          <p className="text-[10px] uppercase tracking-widest text-slate-600 font-bold mb-2 px-2">Operating Modes</p>
          {MODES.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id as Mode)}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${
                activeMode === mode.id 
                  ? `${mode.bg} ${mode.border} border shadow-sm` 
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <mode.icon className={`w-5 h-5 ${activeMode === mode.id ? mode.color : 'text-slate-500 group-hover:text-slate-300'}`} />
              <div className="text-left">
                <p className={`text-sm font-medium ${activeMode === mode.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                  {mode.name}
                </p>
              </div>
              {activeMode === mode.id && (
                <motion.div layoutId="active-indicator" className="ml-auto w-1.5 h-1.5 rounded-full bg-current" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 rounded-2xl bg-gradient-to-b from-white/5 to-transparent border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">System Status</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-500">Neural Load</span>
              <span className="text-slate-300">12%</span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full w-[12%] bg-blue-500 rounded-full" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pl-72 flex flex-col h-screen">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#0a0a0c]/80 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${MODES.find(m => m.id === activeMode)?.bg}`}>
              {React.createElement(MODES.find(m => m.id === activeMode)?.icon || Brain, {
                className: `w-5 h-5 ${MODES.find(m => m.id === activeMode)?.color}`
              })}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">{MODES.find(m => m.id === activeMode)?.name}</h2>
              <p className="text-xs text-slate-500">{MODES.find(m => m.id === activeMode)?.description}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0a0a0c] bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                  {i === 1 ? 'G' : i === 2 ? 'C' : 'M'}
                </div>
              ))}
            </div>
            <div className="h-8 w-px bg-white/10 mx-2" />
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <Command className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-6">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-white/10">
                <Layers className="w-10 h-10 text-blue-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-white tracking-tight">System Initialized</h3>
                <p className="text-slate-400 leading-relaxed">
                  I am the Universal AI Orchestrator. Select an operating mode and provide your first task. I will synthesize logic, creativity, and technical expertise to assist you.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 w-full pt-4">
                {MODES.map(mode => (
                  <button
                    key={mode.id}
                    onClick={() => setActiveMode(mode.id as Mode)}
                    className="p-4 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all text-left group"
                  >
                    <mode.icon className={`w-5 h-5 mb-3 ${mode.color}`} />
                    <p className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">{mode.name}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{mode.description}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-8">
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`flex gap-6 ${msg.role === 'assistant' ? 'bg-white/[0.02] p-6 rounded-3xl border border-white/5' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${
                    msg.role === 'user' 
                      ? 'bg-slate-800 border border-white/10' 
                      : 'bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg shadow-blue-500/10'
                  }`}>
                    {msg.role === 'user' ? <MessageSquare className="w-5 h-5 text-slate-300" /> : <Cpu className="w-5 h-5 text-white" />}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                        {msg.role === 'user' ? 'Operator' : 'Orchestrator'}
                      </span>
                      {msg.mode && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${MODES.find(m => m.id === msg.mode)?.bg} ${MODES.find(m => m.id === msg.mode)?.border} ${MODES.find(m => m.id === msg.mode)?.color}`}>
                          {MODES.find(m => m.id === msg.mode)?.name}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div className="flex gap-6 bg-white/[0.02] p-6 rounded-3xl border border-white/5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-white animate-pulse" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-8 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c] to-transparent">
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute -top-12 left-0 right-0 flex justify-center pointer-events-none">
              <div className="px-4 py-1.5 rounded-full bg-[#0f0f12] border border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <Terminal className="w-3 h-3" />
                Awaiting Command Input
              </div>
            </div>
            
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-[2rem] blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
              <div className="relative bg-[#0f0f12] border border-white/10 rounded-[1.5rem] p-2 flex items-end gap-2 shadow-2xl">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`Command the Orchestrator in ${MODES.find(m => m.id === activeMode)?.name} mode...`}
                  className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder:text-slate-600 p-4 min-h-[60px] max-h-[200px] resize-none"
                  rows={1}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className={`p-4 rounded-2xl transition-all duration-300 flex items-center justify-center ${
                    input.trim() && !isTyping
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:scale-105 active:scale-95'
                      : 'bg-white/5 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-center text-[10px] text-slate-600 mt-4 uppercase tracking-widest font-medium">
              Synthesized Intelligence Protocol v4.0.2 • Secure Connection Established
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
