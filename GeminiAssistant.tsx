import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MessageCircle, X, Send, Loader2, Sparkles, Bot } from 'lucide-react';
import { ChatMessage } from '../types';

const SYSTEM_INSTRUCTION = `
Sen "İyilik Hali Ekosistemi" web sitesinin yapay zeka asistanısın. 
Aşağıdaki bağlamı kullanarak kullanıcıların sistem, iş modeli, eğitim süreci ve vizyon hakkındaki sorularını yanıtla.
Nazik, profesyonel ve davetkar bir dil kullan.
Cevapların kısa ve öz olsun.

BAĞLAM:
Konsept: BDT / ACT Temelli, Ölçülebilir, Modüler, Win-Win ekosistem.
Kurucu: Psikolojik Danışman & BDT/ACT Terapisti.
Hedef: Küçük gruplar (5 kişi), gerçek temas, sürdürülebilir etki.
Farkımız: Tek seferlik workshop değil, süreç odaklı. Ölçülebilir (Başlangıç/Bitiş anketleri).
Vizyon: Psikolojik, bedensel, duygusal, davranışsal iyilik hali.
Hedef Kitle: Öğretmenler, Eğitmenler, Yoga/Fitness hocaları, Çocuk gelişimciler.
Süreç: 
1. Başlangıç Anketleri & Profilleme.
2. Modüller (1. Farkındalık, 2. Derinleşme).
3. Düzenli buluşmalar & ev uygulamaları.
4. Kapanış ölçümleri & Gelişim karnesi.
Faydalar: Eğitmen için sürdürülebilir iş modeli, katılımcı için somut gelişim.
İş Modeli: Şeffaf gelir paylaşımı, birlikte büyüme.
`;

export const GeminiAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Merhaba! İyilik Hali Ekosistemi hakkında size nasıl yardımcı olabilirim?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        history: history,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const result = await chat.sendMessage({ message: userMessage });
      const responseText = result.text;

      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: 'Bağlantı hatası oluştu.', isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Premium Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-8 z-50 group flex items-center justify-center w-14 h-14 bg-black text-white rounded-full shadow-2xl transition-all duration-500 hover:scale-110 hover:shadow-teal-500/20 ${
          isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <Sparkles size={24} className="group-hover:rotate-12 transition-transform duration-300" />
      </button>

      {/* Modern Chat Interface */}
      <div
        className={`fixed bottom-8 right-8 z-50 w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] bg-white/90 backdrop-blur-xl rounded-[32px] shadow-2xl flex flex-col transition-all duration-500 transform origin-bottom-right border border-white/20 overflow-hidden ${
          isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-white/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-white">
               <Bot size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">Asistan</h3>
              <p className="text-xs text-slate-500">AI Powered</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)} 
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] p-4 text-[15px] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-black text-white rounded-2xl rounded-tr-sm'
                    : `bg-gray-100 text-slate-800 rounded-2xl rounded-tl-sm ${msg.isError ? 'text-red-500' : ''}`
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-sm">
                <Loader2 className="animate-spin text-gray-400" size={20} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-5 bg-white/80 backdrop-blur-md border-t border-gray-100">
          <div className="flex items-center gap-2 bg-gray-100 rounded-full px-5 py-3 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Bir soru yazın..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-slate-800 placeholder-gray-400"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="text-teal-600 disabled:text-gray-300 hover:scale-110 transition-transform"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};