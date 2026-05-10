import React, { useEffect, useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { Sparkles, Send, Bot, User, Loader2, BookOpen, ChevronLeft, Maximize2, Trash2, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '../../../shared/types';
import { Toaster, toast } from 'sonner';

export const SidePanel: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageContent, setPageContent] = useState<string>('');
  const [pageTitle, setPageTitle] = useState<string>('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    extractPageContent();
    
    // Listen for messages from background (e.g. summarize selection)
    const listener = (request: any) => {
      if (request.type === 'SUMMARIZE_SELECTION') {
        handleSummarizeSelection(request.text);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const extractPageContent = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    const response = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_CONTENT' });
    if (response && response.success) {
      setPageContent(response.data.content);
      setPageTitle(response.data.title);
    }
  };

  const handleSummarizeSelection = async (text: string) => {
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: `Summarize this selected text: "${text.substring(0, 500)}${text.length > 500 ? '...' : ''}"` }]);
    
    try {
      const result = await fetch('http://localhost:5000/api/summary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Selected Text',
          content: text,
          style: 'detailed',
          length: 50,
        }),
      });

      const data = await result.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.summary }]);
    } catch (error) {
      toast.error('Failed to summarize selection');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/summary/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageContent,
          messages: [...messages, userMessage]
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      toast.error('Chat failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-600/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base">AI Reading Assistant</h1>
            <p className="text-[10px] opacity-50 uppercase tracking-widest font-bold">Powered by GPT-4o</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setMessages([])} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Clear Chat">
            <Trash2 className="w-5 h-5 opacity-50" />
          </button>
          <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Download className="w-5 h-5 opacity-50" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
            <div className="w-20 h-20 bg-white dark:bg-slate-900 rounded-3xl flex items-center justify-center shadow-xl border border-slate-100 dark:border-slate-800">
              <Sparkles className="w-10 h-10 text-primary-500" />
            </div>
            <div className="space-y-2">
              <h2 className="font-bold text-xl">Ask about this page</h2>
              <p className="text-sm opacity-60 max-w-[240px]">I can help you understand the content, find key facts, or summarize sections.</p>
            </div>
            <div className="grid grid-cols-1 gap-2 w-full pt-4">
              {[
                "What are the main points?",
                "Explain this like I'm five",
                "Create a bulleted summary",
                "Is there any bias in this article?"
              ].map((suggestion) => (
                <button 
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm hover:border-primary-500 transition-all shadow-sm"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={idx}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                msg.role === 'assistant' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : 'bg-slate-200 dark:bg-slate-700'
              }`}>
                {msg.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className={`p-4 rounded-2xl max-w-[85%] text-sm leading-relaxed shadow-sm ${
                msg.role === 'assistant' 
                  ? 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800' 
                  : 'bg-primary-600 text-white'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))
        )}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <Loader2 className="w-5 h-5 animate-spin opacity-50" />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800">
        <div className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask anything about the page..."
            className="w-full p-4 pr-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-transparent focus:border-primary-500 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all text-sm min-h-[56px] max-h-32 resize-none"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="absolute right-2 bottom-2 p-2 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-30 disabled:bg-slate-400 transition-all shadow-lg shadow-primary-600/20"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-center opacity-40">AI can make mistakes. Verify important information.</p>
      </div>
    </div>
  );
};
