import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Layout, History, Settings, Sparkles, BookOpen, Clock, Share2, Copy, Bookmark, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SummaryStyle } from '../../../shared/types';
import { Toaster, toast } from 'sonner';

const styles: { id: SummaryStyle; label: string; icon: any }[] = [
  { id: 'short', label: 'Short', icon: BookOpen },
  { id: 'detailed', label: 'Detailed', icon: Layout },
  { id: 'bullets', label: 'Bullets', icon: Layout },
  { id: 'insights', label: 'Insights', icon: Sparkles },
  { id: 'beginner', label: 'ELI5', icon: Sparkles },
  { id: 'technical', label: 'Technical', icon: Layout },
  { id: 'notes', label: 'Study Notes', icon: BookOpen },
  { id: 'tldr', label: 'TL;DR', icon: Clock },
];

export const Popup: React.FC = () => {
  const { preferredStyle, setPreferredStyle, summaryLength, setSummaryLength, loadFromStorage, history, addToHistory } = useStore();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'main' | 'history' | 'settings'>('main');
  const [pageInfo, setPageInfo] = useState<{ title: string; url: string; favicon?: string } | null>(null);

  useEffect(() => {
    loadFromStorage();
    getCurrentPageInfo();
  }, []);

  const getCurrentPageInfo = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      setPageInfo({
        title: tab.title || 'Unknown Page',
        url: tab.url || '',
        favicon: tab.favIconUrl
      });
    }
  };

  const handleSummarize = async () => {
    setLoading(true);
    setSummary(null);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) return;

      const response = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_CONTENT' });
      
      if (response && response.success) {
        const result = await fetch('http://localhost:5000/api/summary/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: response.data.title,
            content: response.data.content,
            style: preferredStyle,
            length: summaryLength,
            url: response.data.url
          }),
        });

        const data = await result.json();
        setSummary(data.summary);
        
        addToHistory({
          id: Date.now().toString(),
          url: response.data.url,
          title: response.data.title,
          favicon: response.data.favicon,
          summary: data.summary,
          timestamp: Date.now()
        });

        toast.success('Summary generated!');
      } else {
        toast.error('Failed to extract page content');
      }
    } catch (error) {
      console.error(error);
      toast.error('Connection failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      toast.success('Copied to clipboard');
    }
  };

  return (
    <div className="flex flex-col h-screen glass text-slate-900 dark:text-slate-100 font-sans">
      <Toaster position="top-center" richColors />
      
      {/* Header */}
      <header className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg tracking-tight">Summarizer<span className="text-primary-500">AI</span></h1>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setActiveTab('main')} className={`p-2 rounded-lg transition-colors ${activeTab === 'main' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            <Layout className="w-5 h-5" />
          </button>
          <button onClick={() => setActiveTab('history')} className={`p-2 rounded-lg transition-colors ${activeTab === 'history' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            <History className="w-5 h-5" />
          </button>
          <button onClick={() => setActiveTab('settings')} className={`p-2 rounded-lg transition-colors ${activeTab === 'settings' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence mode="wait">
          {activeTab === 'main' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Current Page Info */}
              {pageInfo && (
                <div className="p-3 rounded-xl glass-card flex items-center gap-3">
                  {pageInfo.favicon ? (
                    <img src={pageInfo.favicon} className="w-6 h-6 rounded" alt="" />
                  ) : (
                    <div className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded flex items-center justify-center">
                      <BookOpen className="w-4 h-4 opacity-50" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{pageInfo.title}</p>
                    <p className="text-xs opacity-60 truncate">{new URL(pageInfo.url).hostname}</p>
                  </div>
                </div>
              )}

              {/* Style Selector */}
              <div className="grid grid-cols-4 gap-2">
                {styles.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setPreferredStyle(style.id)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                      preferredStyle === style.id 
                      ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-primary-300'
                    }`}
                  >
                    <style.icon className="w-4 h-4 mb-1" />
                    <span className="text-[10px] font-medium">{style.label}</span>
                  </button>
                ))}
              </div>

              {/* Summary Length Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium opacity-70">
                  <span>Concise</span>
                  <span>Length: {summaryLength}%</span>
                  <span>Detailed</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="90" 
                  value={summaryLength} 
                  onChange={(e) => setSummaryLength(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
              </div>

              {/* Action Button */}
              <button
                onClick={handleSummarize}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-lg shadow-primary-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Summarize Now</span>
                  </>
                )}
              </button>

              {/* Summary Display */}
              {summary && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-800/50 shadow-inner border border-slate-100 dark:border-slate-700 relative group"
                >
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{summary}</p>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between">
                    <div className="flex gap-2">
                      <button onClick={copyToClipboard} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors" title="Copy">
                        <Copy className="w-4 h-4 opacity-60" />
                      </button>
                      <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors" title="Save">
                        <Bookmark className="w-4 h-4 opacity-60" />
                      </button>
                    </div>
                    <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors" title="Share">
                      <Share2 className="w-4 h-4 opacity-60" />
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3"
            >
              <h2 className="text-sm font-bold opacity-60 uppercase tracking-wider px-1">Recent Summaries</h2>
              {history.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                    <Clock className="w-6 h-6 opacity-30" />
                  </div>
                  <p className="text-sm opacity-50">No history yet</p>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl glass-card hover:border-primary-300 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <img src={item.favicon || ''} className="w-5 h-5 rounded" alt="" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary-600 transition-colors">{item.title}</p>
                        <p className="text-[10px] opacity-50">{new Date(item.timestamp).toLocaleDateString()}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 opacity-30 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <h3 className="text-sm font-bold opacity-60 uppercase tracking-wider">AI Configuration</h3>
                <div className="space-y-2">
                  <label className="text-xs font-semibold opacity-70">OpenAI API Key</label>
                  <input 
                    type="password" 
                    placeholder="sk-..." 
                    className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm"
                  />
                  <p className="text-[10px] opacity-50 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Your key is stored locally and never shared.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold opacity-60 uppercase tracking-wider">Appearance</h3>
                <div className="grid grid-cols-3 gap-2">
                  {['Light', 'Dark', 'System'].map((t) => (
                    <button key={t} className="py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
                <p className="text-xs text-amber-800 dark:text-amber-400 leading-relaxed">
                  <strong>Note:</strong> To use this extension, make sure the backend server is running on <code>localhost:5000</code>.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center">
        <p className="text-[10px] opacity-40">Built with ✨ by Antigravity AI</p>
      </footer>
    </div>
  );
};
