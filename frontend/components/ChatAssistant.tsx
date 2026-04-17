import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Loader2, Sparkles } from 'lucide-react';
import { ChatMessage, Product } from '../types.ts';
import { sendChatMessage } from '../services/geminiService.ts';

interface ChatAssistantProps {
    catalog: Product[];
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ catalog }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: 'init', role: 'model', text: 'Hi 👋 I’m AURA AI. Ask me anything!' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input.trim() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const responseText = await sendChatMessage(messages, userMsg.text, catalog);
            const modelMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
            setMessages(prev => [...prev, modelMsg]);
        } catch (error) {
            const errorMsg: ChatMessage = { id: Date.now().toString(), role: 'model', text: 'Connection lost. Please try again.' };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            {/* Floating Button - Updated to match image */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-blue-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.6)] hover:scale-110 transition-transform duration-300 z-40 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
            >
                <Sparkles size={24} />
            </button>

            {/* Chat Window */}
            <div className={`fixed bottom-6 right-6 w-[380px] h-[550px] max-h-[85vh] glass-card rounded-2xl shadow-2xl flex flex-col z-50 transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>
                
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5 rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white shadow-lg">
                            <Bot size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-sm flex items-center gap-2">
                                AURA AI <span className="flex h-2 w-2 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span></span>
                            </h3>
                            <p className="text-xs text-textMuted">Intelligent Assistant</p>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed shadow-md ${
                                msg.role === 'user' 
                                ? 'bg-gradient-to-r from-primary to-primaryHover text-white rounded-br-sm' 
                                : 'bg-surfaceLight/80 border border-white/5 text-gray-200 rounded-bl-sm'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-surfaceLight/80 border border-white/5 rounded-2xl rounded-bl-sm p-3.5 flex items-center gap-3 shadow-md">
                                <Loader2 size={16} className="animate-spin text-primary" />
                                <span className="text-xs text-gray-400 font-medium">AURA is thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-white/10 bg-black/20 rounded-b-2xl">
                    <div className="relative flex items-center">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask AURA anything..."
                            className="w-full bg-surfaceLight/50 border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none h-[50px] backdrop-blur-sm transition-all"
                            rows={1}
                        />
                        <button 
                            onClick={handleSend}
                            disabled={!input.trim() || isLoading}
                            className="absolute right-2 p-2 text-primary hover:text-primaryHover disabled:text-gray-600 transition-colors"
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};
