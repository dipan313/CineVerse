import React, { useState, useMemo, useRef, useEffect } from 'react';
import { RmovieTab, UserProfile, Movie } from '../types/movie';
import {
  Film,
  Search,
  Bookmark,
  Layers,
  Trophy,
  Users,
  Zap,
  RefreshCw,
  LogOut,
  Copy,
  Check,
  Bot,
  Sparkles,
  Eye,
  X,
  PlusCircle,
  UserPlus,
  MoreHorizontal
} from 'lucide-react';
import { weeklySyncEngine } from '../services/weeklySyncEngine';
import { cinemaDb } from '../db/cinemaDatabase';

interface NavbarProps {
  movies: Movie[];
  activeTab: RmovieTab;
  setActiveTab: (tab: RmovieTab) => void;
  watchlistCount: number;
  watchedCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  currentUser: UserProfile;
  onSignOut: () => void;
  onOpenAutoImport: () => void;
  onOpenCinePedia: () => void;
  onSyncStarted: (summary?: string) => void;
  onSelectMovie?: (m: Movie) => void;
  onOpenAvatarSelector?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  movies,
  activeTab,
  setActiveTab,
  watchlistCount,
  watchedCount,
  searchQuery,
  setSearchQuery,
  currentUser,
  onSignOut,
  onOpenAutoImport,
  onOpenCinePedia,
  onSyncStarted,
  onSelectMovie,
  onOpenAvatarSelector
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchExpanded, setIsMobileSearchExpanded] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close search dropdown & more menu on outside click or Escape
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Instant Live Search Matches for Dropdown
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return movies
      .filter(
        m =>
          m.title.toLowerCase().includes(q) ||
          (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
          (m.director && m.director.toLowerCase().includes(q)) ||
          m.genres.some(g => g.toLowerCase().includes(q)) ||
          (m.industry && m.industry.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [movies, searchQuery]);

  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);

    try {
      const res = await weeklySyncEngine.performSync(cinemaDb.getMovies());
      // Merge only poster & verification timestamp onto latest DB state to prevent overwriting user edits made during sync
      const latestMap = new Map(res.updatedMovies.map(m => [m.id, m]));
      const mergedMovies = cinemaDb.getMovies().map(current => {
        const verified = latestMap.get(current.id);
        return verified
          ? { ...current, poster: verified.poster, lastVerifiedAt: verified.lastVerifiedAt }
          : current;
      });
      cinemaDb.setMovies(mergedMovies);
      onSyncStarted(res.summary);
    } catch (e) {
      console.error('Sync error', e);
      onSyncStarted('Sync could not complete. Please try again.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.friendCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setIsSearchOpen(true);
    if (val.trim() && activeTab !== 'home') {
      setActiveTab('home');
    }
  };

  const handleSelectSearchResult = (movie: Movie) => {
    if (onSelectMovie) {
      onSelectMovie(movie);
    } else {
      setActiveTab('home');
    }
    setSearchQuery('');
    setIsSearchOpen(false);
    setIsMobileSearchExpanded(false);
  };

  const isSecondaryTab = activeTab === 'franchises' || activeTab === 'leaderboard' || activeTab === 'friends';

  return (
    <>
      {/* Top Fixed Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-[#0a0a0f]/95 backdrop-blur-xl border-b border-white/10 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-3">
            {/* Logo & Brand */}
            <div
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group shrink-0"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
                <Film className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <div className="font-heading font-black text-base sm:text-xl tracking-tight text-white flex items-center gap-0.5 sm:gap-1">
                  CINE<span className="text-red-500">VERSE</span>
                </div>
                <p className="text-[7px] sm:text-[9px] font-mono tracking-widest text-slate-400 hidden xs:block">
                  GLOBAL CINEMA
                </p>
              </div>
            </div>

            {/* Search Bar - Desktop & Tablet */}
            <div ref={searchContainerRef} className="hidden sm:flex flex-1 max-w-xs relative">
              <div className="relative flex items-center w-full">
                <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search movies, Marvel, DC, Bollywood..."
                  className="w-full bg-[#141724] border border-white/10 focus:border-red-500 rounded-2xl pl-10 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchOpen(false);
                    }}
                    className="absolute right-2.5 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Instant Live Search Results Dropdown */}
              {isSearchOpen && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0e111d] border border-red-500/30 rounded-2xl shadow-2xl p-2 space-y-1.5 z-50 animate-in fade-in">
                  <div className="text-[9px] font-mono font-bold text-slate-500 uppercase px-2 pt-1">
                    Instant Movie Matches
                  </div>
                  {searchResults.map(movie => (
                    <div
                      key={movie.id}
                      onClick={() => handleSelectSearchResult(movie)}
                      className="p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-2.5"
                    >
                      <img src={movie.poster} alt={movie.title} className="w-7 h-10 object-cover rounded-lg bg-slate-800" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs text-white truncate">{movie.title}</div>
                        <div className="text-[10px] text-slate-400">
                          {movie.year} • {(movie.industry || 'cinema').toUpperCase()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => setActiveTab('home')}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'home'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Catalog
              </button>

              <button
                onClick={() => setActiveTab('timeline')}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'timeline'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>MCU & DC</span>
              </button>

              <button
                onClick={() => setActiveTab('watched')}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'watched'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span>Watched</span>
                {watchedCount > 0 && (
                  <span className="px-1.5 h-4 rounded-full bg-emerald-500 text-white font-black text-[9px] flex items-center justify-center">
                    {watchedCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('watchlist')}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'watchlist'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                <span>Watchlist</span>
                {watchlistCount > 0 && (
                  <span className="px-1.5 h-4 rounded-full bg-amber-500 text-black font-black text-[9px] flex items-center justify-center">
                    {watchlistCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('cinespace')}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'cinespace'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>CineSpace</span>
              </button>

              <button
                onClick={() => setActiveTab('communities')}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === 'communities'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>Guilds</span>
              </button>

              {/* More Menu: Franchises, Leaderboard, Friends */}
              <div ref={moreMenuRef} className="relative">
                <button
                  onClick={() => setIsMoreMenuOpen(prev => !prev)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                    isSecondaryTab
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                  title="Franchises, Leaderboard & Friends"
                >
                  <MoreHorizontal className="w-4 h-4" />
                  <span>More</span>
                </button>

                {isMoreMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#0e111d] border border-white/15 shadow-2xl p-1.5 space-y-1 z-50">
                    <button
                      onClick={() => {
                        setActiveTab('franchises');
                        setIsMoreMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                        activeTab === 'franchises' ? 'bg-red-600 text-white' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <span>Franchises</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('leaderboard');
                        setIsMoreMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                        activeTab === 'leaderboard' ? 'bg-red-600 text-white' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      <span>Leaderboard</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('friends');
                        setIsMoreMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                        activeTab === 'friends' ? 'bg-red-600 text-white' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Friends & Chat</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Action Tools */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Mobile Search Icon Toggle */}
              <button
                onClick={() => setIsMobileSearchExpanded(!isMobileSearchExpanded)}
                className="sm:hidden p-2 rounded-xl bg-white/5 text-slate-300 hover:text-white border border-white/10"
                title="Search Movies"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Auto-Import Film Button */}
              <button
                onClick={onOpenAutoImport}
                className="p-2 rounded-xl bg-white/5 hover:bg-red-600/20 border border-white/10 hover:border-red-500/40 text-slate-300 hover:text-red-300 transition-all text-xs flex items-center gap-1"
                title="Auto-Import Movie by Title or IMDb ID"
              >
                <PlusCircle className="w-4 h-4 text-red-400" />
                <span className="hidden xl:inline font-bold">Import</span>
              </button>

              {/* CinePedia AI Fact Checker Button */}
              <button
                onClick={onOpenCinePedia}
                className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-cyan-600/20 to-blue-600/20 hover:from-cyan-600/30 hover:to-blue-600/30 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-950/30 transition-all hover:scale-105"
                title="Open CinePedia AI Fact-Checker"
              >
                <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400" />
                <span className="hidden xs:inline">CinePedia AI</span>
              </button>

              {/* 7-Day Sync Trigger */}
              <button
                onClick={handleManualSync}
                disabled={isSyncing}
                className="hidden sm:flex p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all text-xs items-center gap-1.5"
                title="7-Day Automated Web Sync"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>

              {/* User Profile Character Avatar Trigger */}
              <div
                onClick={onOpenAvatarSelector}
                className="flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 sm:pl-2 rounded-2xl bg-[#141724] border border-white/10 hover:border-red-500/50 hover:bg-white/5 cursor-pointer transition-all group shrink-0"
                title="Click to customize character avatar profile picture"
              >
                <div className="relative">
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.displayName}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(currentUser.displayName)}`;
                      }
                    }}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover bg-slate-800 ring-1 ring-red-500/40 group-hover:ring-red-500 transition-all"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#141724]" />
                </div>
                <div className="hidden md:block text-left pr-1">
                  <div className="font-bold text-[11px] text-white truncate max-w-[85px] group-hover:text-red-400 transition-colors">
                    {currentUser.displayName}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyCode();
                    }}
                    className="font-mono text-[9px] text-amber-400 flex items-center gap-1 hover:underline"
                    title="Click to copy friend code"
                  >
                    <span>{currentUser.friendCode}</span>
                    {copiedCode ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5 opacity-60" />}
                  </button>
                </div>
              </div>

              {/* Sign Out Button */}
              <button
                onClick={onSignOut}
                className="p-2 rounded-xl bg-white/5 hover:bg-red-600/20 text-slate-400 hover:text-red-400 border border-white/10 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>

          {/* Expanded Search Bar on Mobile */}
          {isMobileSearchExpanded && (
            <div className="sm:hidden pb-3 pt-1 animate-in slide-in-from-top-2">
              <div className="relative flex items-center w-full">
                <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search Marvel, DC, Bollywood, Bengali..."
                  className="w-full bg-[#141724] border border-red-500/50 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none shadow-lg"
                />
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setIsMobileSearchExpanded(false);
                  }}
                  className="absolute right-2.5 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="mt-2 bg-[#0e111d] border border-red-500/30 rounded-xl p-2 space-y-1 z-50">
                  {searchResults.map(movie => (
                    <div
                      key={movie.id}
                      onClick={() => handleSelectSearchResult(movie)}
                      className="p-1.5 rounded-lg hover:bg-white/5 flex items-center gap-2 cursor-pointer"
                    >
                      <img src={movie.poster} alt={movie.title} className="w-6 h-8 object-cover rounded bg-slate-800" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs text-white truncate">{movie.title}</div>
                        <div className="text-[9px] text-slate-400">
                          {movie.year} • {(movie.industry || 'cinema').toUpperCase()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* MOBILE BOTTOM NAVIGATION DOCK */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090b14]/95 backdrop-blur-2xl border-t border-white/10 px-1 py-2 select-none shadow-[0_-10px_25px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-around max-w-xl mx-auto overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'home' ? 'text-red-500 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Film className="w-4 h-4" />
            <span className="text-[9px]">Catalog</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'timeline' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span className="text-[9px]">MCU/DC</span>
          </button>

          <button
            onClick={() => setActiveTab('watched')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all relative shrink-0 ${
              activeTab === 'watched' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span className="text-[9px]">Watched</span>
            {watchedCount > 0 && (
              <span className="absolute top-0 right-1 px-1 h-3.5 rounded-full bg-emerald-500 text-white font-black text-[8px] flex items-center justify-center">
                {watchedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all relative shrink-0 ${
              activeTab === 'watchlist' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span className="text-[9px]">Watchlist</span>
            {watchlistCount > 0 && (
              <span className="absolute top-0 right-1 px-1 h-3.5 rounded-full bg-amber-500 text-black font-black text-[8px] flex items-center justify-center">
                {watchlistCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('cinespace')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'cinespace' ? 'text-pink-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-[9px]">Space</span>
          </button>

          <button
            onClick={() => setActiveTab('communities')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'communities' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span className="text-[9px]">Guilds</span>
          </button>

          <button
            onClick={() => setActiveTab('franchises')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'franchises' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-[9px]">Sagas</span>
          </button>

          <button
            onClick={() => setActiveTab('friends')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'friends' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span className="text-[9px]">Friends</span>
          </button>

          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all shrink-0 ${
              activeTab === 'leaderboard' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span className="text-[9px]">Ranks</span>
          </button>
        </div>
      </div>
    </>
  );
};
