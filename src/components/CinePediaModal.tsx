import React, { useState, useEffect, useRef } from 'react';
import { CinePediaMessage, Movie } from '../types/movie';
import { cinepediaService, createCinePediaId } from '../services/cinepediaEngine';
import { cinemaDb } from '../db/cinemaDatabase';
import {
  Bot,
  X,
  Send,
  Sparkles,
  ShieldCheck,
  Key,
  Trash2,
  Zap,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  BookOpen
} from 'lucide-react';

interface CinePediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMovie?: (movie: Movie) => void;
}

/**
 * Lightweight, safe React Markdown renderer for structured CinePedia answers.
 * Supports headings (## / ###), bullet lists, numbered lists, blockquotes,
 * bold (**...**), italic (*...*), and inline code (`...`) with zero raw HTML.
 */
const renderInlineFormatting = (text: string): React.ReactNode[] => {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-cyan-200/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-white/10 text-amber-300 font-mono text-[11px]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const FormattedCinePediaBody: React.FC<{ content: string }> = ({ content }) => {
  const cleanText = content
    .replace(/^\[(VERIFIED TRUE|BUSTED MYTH|CANON CONFIRMED|BEHIND THE SCENES|BOX OFFICE FACT)\]\s*:?\s*/i, '')
    .trim();

  const lines = cleanText.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyPrefix: number) => {
    if (!listItems) return;
    const Tag = listItems.ordered ? 'ol' : 'ul';
    blocks.push(
      <Tag
        key={`list-${keyPrefix}`}
        className={`space-y-1.5 my-2 ${
          listItems.ordered ? 'list-decimal list-inside' : 'space-y-1.5'
        }`}
      >
        {listItems.items.map((item, i) => (
          <li key={i} className="text-xs sm:text-[13px] text-slate-200 leading-relaxed flex items-start gap-2">
            {!listItems?.ordered && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0" />
            )}
            <span className="flex-1">{renderInlineFormatting(item)}</span>
          </li>
        ))}
      </Tag>
    );
    listItems = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (line.startsWith('### ') || line.startsWith('## ')) {
      flushList(idx);
      const heading = line.replace(/^#{2,3}\s+/, '');
      blocks.push(
        <h5
          key={`h-${idx}`}
          className="text-[11px] font-black uppercase tracking-wider text-cyan-300 pt-2 first:pt-0 pb-0.5 border-b border-white/10"
        >
          {heading}
        </h5>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const itemText = line.slice(2).trim();
      if (!listItems || listItems.ordered) {
        flushList(idx);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(itemText);
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(idx);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(orderedMatch[1]);
      return;
    }

    if (line.startsWith('> ')) {
      flushList(idx);
      blocks.push(
        <div
          key={`quote-${idx}`}
          className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200"
        >
          {renderInlineFormatting(line.slice(2))}
        </div>
      );
      return;
    }

    flushList(idx);
    blocks.push(
      <p key={`p-${idx}`} className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList(lines.length);
  return <div className="space-y-2">{blocks}</div>;
};

export const CinePediaModal: React.FC<CinePediaModalProps> = ({
  isOpen,
  onClose,
  onSelectMovie
}) => {
  const [messages, setMessages] = useState<CinePediaMessage[]>(() => cinemaDb.getCinePediaHistory());
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [groqKey, setGroqKey] = useState(() => cinepediaService.getApiKey());
  const [savedKeyToast, setSavedKeyToast] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Refresh history whenever modal opens (e.g., after account switch)
  useEffect(() => {
    if (isOpen) {
      setMessages(cinemaDb.getCinePediaHistory());
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickFactQueries = [
    'Is Robert Downey Jr. confirmed as Doctor Doom in Avengers: Doomsday?',
    'Did Darth Vader say "Luke, I am your father"?',
    'Did Satyajit Ray compose the musical score for Sonar Kella?',
    'Tell me about Interstellar',
    'What Oscar records did RRR break?'
  ];

  const handleSend = async (queryText?: string) => {
    const q = (queryText || inputQuery).trim();
    if (!q || loading) return;

    const userMsg: CinePediaMessage = {
      id: createCinePediaId('usr'),
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    cinemaDb.addCinePediaMessage(userMsg);
    setInputQuery('');
    setLoading(true);

    try {
      const response = await cinepediaService.ask(
        q,
        nextMessages,
        cinemaDb.getMovies(),
        cinemaDb.getFranchises()
      );
      response.timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [...prev, response]);
      cinemaDb.addCinePediaMessage(response);
    } catch {
      const errMsg: CinePediaMessage = {
        id: createCinePediaId('err'),
        role: 'assistant',
        badge: 'NEEDS LIVE AI',
        summary: 'Unable to complete fact-check request right now.',
        content: 'Please try again or verify your Groq API key in settings.',
        sourceLabel: 'Error Handler',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
      cinemaDb.addCinePediaMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKeys = (e: React.FormEvent) => {
    e.preventDefault();
    cinepediaService.setApiKey(groqKey);
    if (!groqKey.trim()) {
      setGroqKey(cinepediaService.getDefaultApiKey());
    }
    setSavedKeyToast(true);
    setTimeout(() => {
      setSavedKeyToast(false);
      setIsSettingsOpen(false);
    }, 1200);
  };

  const handleResetDefaultKey = () => {
    cinepediaService.setApiKey('');
    setGroqKey(cinepediaService.getDefaultApiKey());
    setSavedKeyToast(true);
    setTimeout(() => setSavedKeyToast(false), 1200);
  };

  const handleClearChat = () => {
    cinemaDb.clearCinePediaHistory();
    setMessages([]);
  };

  const handleCopyAnswer = (msg: CinePediaMessage) => {
    const text = [msg.badge ? `[${msg.badge}]` : '', msg.summary || '', msg.content]
      .filter(Boolean)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case 'CANON CONFIRMED':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'BUSTED MYTH':
        return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'BEHIND THE SCENES':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'BOX OFFICE FACT':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      case 'CATALOG FACT':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'NEEDS LIVE AI':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-2xl p-3 sm:p-6 flex flex-col items-center justify-start sm:justify-center animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] h-full sm:h-[680px] rounded-3xl bg-[#0d101a] border border-cyan-500/30 shadow-2xl shadow-cyan-950/40 flex flex-col justify-between overflow-hidden relative my-auto"
      >
        {/* Header Bar */}
        <div className="p-3.5 sm:p-4 bg-gradient-to-r from-[#12172b] via-[#0f1424] to-[#12172b] border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-600/30 text-white">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-black text-base text-white flex items-center gap-1.5">
                <span>CINEPEDIA</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-500/30 text-cyan-400">
                  AI FACT-CHECKER
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">
                Structured Lore, Canon, Catalog Specs & Myth-Busting
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors"
              title="Groq API Key Settings"
            >
              <Key className="w-4 h-4 text-cyan-400" />
            </button>

            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                className="p-2 rounded-xl bg-white/5 hover:bg-red-600/20 text-slate-400 hover:text-red-400 border border-white/10 transition-colors"
                title="Clear Chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* API Settings Drawer */}
        {isSettingsOpen && (
          <div className="p-4 bg-[#141829] border-b border-cyan-500/30 animate-in slide-in-from-top-4 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-white flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-cyan-400" />
                <span>Groq Live AI Settings (GPT-OSS 120B / Qwen3)</span>
              </h4>
              <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-white text-xs">
                Close
              </button>
            </div>

            <form onSubmit={handleSaveKeys} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Groq API Key</label>
                <input
                  type="password"
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full bg-[#0d101a] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] text-slate-400">
                  {savedKeyToast ? '✅ Groq API key updated!' : 'Uses .env default unless overridden locally. Leave blank to reset.'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefaultKey}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs transition-all"
                  >
                    Use Default
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Save Key
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Chat Messages Body */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-xl shadow-cyan-950/50">
                <Sparkles className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h4 className="font-heading font-extrabold text-base text-white">
                  Welcome to CinePedia Fact-Checker
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ask about MCU/DC canon, movie specs & streaming platforms, box office records, or bust cinema myths.
                </p>
              </div>

              <div className="space-y-2 w-full pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block text-left">
                  Try a Fact Check:
                </span>
                <div className="space-y-1.5">
                  {quickFactQueries.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(prompt)}
                      className="w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 text-xs text-slate-300 hover:text-cyan-300 transition-all flex items-center gap-2"
                    >
                      <Zap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="truncate">{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map(msg => {
              const isMe = msg.role === 'user';
              const linkedMovie = msg.relatedMovieId ? cinemaDb.getMovieById(msg.relatedMovieId) : undefined;

              return (
                <div key={msg.id} className={`flex gap-3 ${isMe ? 'justify-end' : 'justify-start'}`}>
                  {!isMe && (
                    <div className="w-8 h-8 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[88%] space-y-1.5 ${isMe ? 'items-end' : 'items-start'}`}>
                    {/* Top Verdict Badge & Source Meta */}
                    {!isMe && (
                      <div className="flex flex-wrap items-center gap-2">
                        {msg.badge && (
                          <span className={`inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getBadgeStyle(msg.badge)}`}>
                            {msg.badge === 'NEEDS LIVE AI' ? (
                              <AlertCircle className="w-3 h-3" />
                            ) : (
                              <ShieldCheck className="w-3 h-3" />
                            )}
                            <span>{msg.badge}</span>
                          </span>
                        )}
                        {msg.sourceLabel && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-mono text-slate-400 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                            <BookOpen className="w-2.5 h-2.5 text-cyan-400" />
                            <span>{msg.sourceLabel}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Message Card */}
                    <div
                      className={`rounded-2xl ${
                        isMe
                          ? 'px-4 py-3 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-br-none shadow-md text-xs sm:text-sm'
                          : 'p-4 bg-[#141829] text-slate-200 border border-white/10 rounded-bl-none shadow-inner space-y-3'
                      }`}
                    >
                      {isMe ? (
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      ) : (
                        <>
                          {msg.summary && (
                            <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-transparent border-l-2 border-cyan-400 text-xs sm:text-sm font-semibold text-white leading-snug">
                              {msg.summary}
                            </div>
                          )}

                          {msg.content && msg.content.trim().length > 0 && (
                            <FormattedCinePediaBody content={msg.content} />
                          )}

                          {/* Footer Actions: Open Movie Card + Copy */}
                          <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-2">
                            {linkedMovie && onSelectMovie ? (
                              <button
                                type="button"
                                onClick={() => onSelectMovie(linkedMovie)}
                                className="px-2.5 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-[11px] font-bold text-red-300 flex items-center gap-1.5 transition-colors"
                              >
                                <span>Open {linkedMovie.title}</span>
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            ) : (
                              <span />
                            )}

                            <button
                              type="button"
                              onClick={() => handleCopyAnswer(msg)}
                              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    <span className="text-[9px] text-slate-500 px-1 block">{msg.timestamp}</span>
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex gap-3 justify-start items-center">
              <div className="w-8 h-8 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shrink-0 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3 rounded-2xl bg-[#141829] text-cyan-300 text-xs border border-white/10 flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Verifying facts against cinema archives...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-3.5 sm:p-4 bg-[#12172b] border-t border-white/10 flex gap-2 shrink-0">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Fact-check a movie, director, canon timeline, or box office record..."
            className="flex-1 bg-[#0d101a] border border-white/10 rounded-2xl px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || loading}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30 disabled:opacity-40 transition-all flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Verify</span>
          </button>
        </form>
      </div>
    </div>
  );
};
