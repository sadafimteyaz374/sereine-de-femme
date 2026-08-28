import React, { useState, useEffect, useRef } from "react";
import api from "../../../config/api";
import { Send, Bot, User, HelpCircle } from "lucide-react";

const HelpCenter = () => {
    const [messages, setMessages] = useState([
        { sender: "ai", text: "Hello! Welcome to Sereine De Femme Help Center. How can I assist you with our products, shipping, or returns today?" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    // Local backup answers agar live AI server busy ho ya fail ho jaye
    const getLocalFallbackAnswer = (query) => {
        const q = query.toLowerCase();
        if (q.includes("shipping") || q.includes("time") || q.includes("delivery")) {
            return "Standard shipping usually takes 3 to 5 business days across India. Express delivery options are available at checkout.";
        } else if (q.includes("return") || q.includes("exchange") || q.includes("policy")) {
            return "We offer a 7-day hassle-free return and exchange policy for unused items in their original packaging.";
        } else if (q.includes("order") || q.includes("where")) {
            return "You can check your order status by logging into your account and visiting the 'My Orders' section.";
        }
        return null;
    };

    const handleSendMessage = async (textToSend) => {
        const messageText = textToSend || input;
        if (!messageText.trim() || loading) return;

        setInput("");
        setMessages((prev) => [...prev, { sender: "user", text: messageText }]);
        setLoading(true);

        try {
            const response = await api.post('/faq/chat', { message: messageText });
            if (response.data && response.data.success && response.data.reply) {
                setMessages((prev) => [...prev, { sender: "ai", text: response.data.reply }]);
            } else {
                throw new Error("Invalid server response");
            }
        } catch (err) {
            console.warn("Live chat API failed, using fallback:", err);
            const fallbackReply = getLocalFallbackAnswer(messageText);
            if (fallbackReply) {
                setMessages((prev) => [...prev, { sender: "ai", text: fallbackReply }]);
            } else {
                setMessages((prev) => [
                    ...prev, 
                    { sender: "ai", text: "Thank you for reaching out! For immediate assistance regarding your queries, please check our collection pages or drop us an email." }
                ]);
            }
        } finally {
            setLoading(false);
        }
    };

    const quickChips = [
        "What is shipping time?",
        "Return & Exchange Policy",
        "Where is my order?"
    ];

    return (
        <div className="max-w-3xl mx-auto px-6 py-12 min-h-screen flex flex-col">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-8 space-y-3">
                <div className="inline-flex p-3 rounded-full bg-zinc-100 text-zinc-900 mb-1">
                    <HelpCircle size={22} />
                </div>
                <h1 className="text-2xl md:text-3xl font-serif font-light tracking-widest text-zinc-900 uppercase">
                    Help Center & FAQs
                </h1>
                <div className="w-10 h-[1px] bg-zinc-400 mx-auto"></div>
                <p className="text-xs uppercase tracking-widest text-zinc-500 leading-relaxed">
                    Have questions about shipping, returns, or our collections? Ask our AI assistant instantly.
                </p>
            </div>

            {/* Direct Embedded Chat Box */}
            <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden flex flex-col flex-1 h-[520px] mb-12">
                {/* Chat Header inside Box */}
                <div className="bg-zinc-900 text-white px-5 py-3.5 flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                        <Bot size={16} />
                    </div>
                    <div>
                        <h2 className="text-[11px] uppercase tracking-widest font-medium">Sereine Assistant</h2>
                        <p className="text-[9px] text-zinc-400 tracking-wider">Online | Live & Smart AI</p>
                    </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-zinc-50/50">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex items-start space-x-2.5 ${msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
                        >
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                                msg.sender === "user" ? "bg-zinc-900 text-white" : "bg-zinc-200 text-zinc-800"
                            }`}>
                                {msg.sender === "user" ? <User size={13} /> : <Bot size={13} />}
                            </div>
                            <div className={`max-w-[78%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                                msg.sender === "user" 
                                    ? "bg-zinc-900 text-white rounded-tr-none" 
                                    : "bg-white text-zinc-800 border border-zinc-200 rounded-tl-none shadow-xs"
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex items-center space-x-2.5">
                            <div className="w-7 h-7 rounded-full bg-zinc-200 text-zinc-800 flex items-center justify-center text-[10px]">
                                <Bot size={13} />
                            </div>
                            <div className="bg-white border border-zinc-200 px-3.5 py-2.5 rounded-2xl rounded-tl-none text-xs text-zinc-400 tracking-widest animate-pulse">
                                Thinking...
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Quick Suggestion Chips */}
                <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-100 flex gap-2 overflow-x-auto no-scrollbar">
                    {quickChips.map((chip, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSendMessage(chip)}
                            className="text-[11px] bg-white border border-zinc-200 text-zinc-700 px-3 py-1.5 rounded-full whitespace-nowrap hover:bg-zinc-900 hover:text-white transition shadow-2xs"
                        >
                            {chip}
                        </button>
                    ))}
                </div>

                {/* Input Bar */}
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="p-3.5 bg-white border-t border-zinc-200 flex items-center space-x-2.5">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your message about shipping, returns, products..."
                        className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-zinc-400 transition"
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="bg-zinc-900 text-white px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest hover:bg-zinc-800 transition disabled:opacity-50 flex items-center space-x-2"
                    >
                        <span>Send</span>
                        <Send size={13} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default HelpCenter;