import React, { useState, useEffect } from 'react';
import { Movie, RmovieTab, UserProfile } from './types/movie';
import { cinemaDb, DatabaseState } from './db/cinemaDatabase';
import { authService } from './db/supabaseClient';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { UniverseTimelineView } from './components/UniverseTimelineView';
import { FranchisesView } from './components/FranchisesView';
import { CommunitiesView } from './components/CommunitiesView';
import { CineSpaceSocialView } from './components/CineSpaceSocialView';
import { FriendsView } from './components/FriendsView';
import { WatchlistView } from './components/WatchlistView';
import { WatchedView } from './components/WatchedView';
import { LeaderboardView } from './components/LeaderboardView';
import { MovieDetailsModal } from './components/MovieDetailsModal';
import { TrailerModal } from './components/TrailerModal';
import { ShareMovieModal } from './components/ShareMovieModal';
import { CinePediaModal } from './components/CinePediaModal';
import { AddMovieAutoImportModal } from './components/AddMovieAutoImportModal';
import { AvatarSelectorModal } from './components/AvatarSelectorModal';
import { LandingPage } from './components/LandingPage';
import { CinematicLoader } from './components/CinematicLoader';
import { Check } from 'lucide-react';

export const App: React.FC = () => {
  const [isCinematicLoading, setIsCinematicLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const user = authService.getCurrentUser();
    cinemaDb.switchUserContext(user?.id || null);
    return user;
  });
  const [activeTab, setActiveTab] = useState<RmovieTab>('home');
  const [dbState, setDbState] = useState<DatabaseState>(() => cinemaDb.getState());

  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [activeTrailerId, setActiveTrailerId] = useState<string | null>(null);
  const [shareMovieTarget, setShareMovieTarget] = useState<Movie | null>(null);
  const [isAutoImportOpen, setIsAutoImportOpen] = useState(false);
  const [isCinePediaOpen, setIsCinePediaOpen] = useState(false);
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const [syncToastMessage, setSyncToastMessage] = useState<string | null>(null);

  // Sync root theme class
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light-theme');
    } else {
      root.classList.remove('dark');
      root.classList.add('light-theme');
    }
  }, [isDarkMode]);

  // Subscribe to Auth changes & switch user DB context
  useEffect(() => {
    const unsubscribeAuth = authService.subscribe((user) => {
      cinemaDb.switchUserContext(user?.id || null);
      setCurrentUser(user);
    });
    return unsubscribeAuth;
  }, []);

  // Subscribe to Database changes
  useEffect(() => {
    const unsubscribeDb = cinemaDb.subscribe((newState) => {
      setDbState({ ...newState });
      setSelectedMovie(prev => {
        if (!prev) return null;
        return newState.movies.find(m => m.id === prev.id) || prev;
      });
    });
    return unsubscribeDb;
  }, []);

  if (isCinematicLoading) {
    return <CinematicLoader onComplete={() => setIsCinematicLoading(false)} />;
  }

  if (!currentUser) {
    return <LandingPage onAuthenticated={() => setCurrentUser(authService.getCurrentUser())} />;
  }

  const movies = dbState.movies;
  const franchises = dbState.franchises;
  const lastWatchedMovie = cinemaDb.getLastWatchedMovie();

  const watchlistCount = movies.filter(m => m.isWatchlist).length;
  const watchedCount = movies.filter(m => m.isWatched).length;

  const handleToggleWatchlist = (movie: Movie) => {
    const updated = cinemaDb.toggleWatchlist(movie.id);
    if (updated && selectedMovie && selectedMovie.id === movie.id) {
      setSelectedMovie(updated);
    }
  };

  const handleToggleWatched = (movie: Movie) => {
    const updated = cinemaDb.toggleWatched(movie.id);
    if (updated && selectedMovie && selectedMovie.id === movie.id) {
      setSelectedMovie(updated);
    }
  };

  const handleRate = (movie: Movie, rating: number) => {
    cinemaDb.rateMovie(movie.id, rating);
  };

  const handleDeleteFromWatchlist = (movie: Movie) => {
    if (movie.isWatchlist) {
      cinemaDb.toggleWatchlist(movie.id);
    }
  };

  const handleAddMovie = (newMovie: Movie) => {
    cinemaDb.addMovie(newMovie);
  };

  const handleSyncCompleted = (message?: string) => {
    setSyncToastMessage(message || '7-Day Web Sync Complete: Movie ratings & posters verified.');
    setTimeout(() => setSyncToastMessage(null), 4000);
  };

  const displayedMovies = searchQuery.trim()
    ? movies.filter(
        m =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.originalTitle && m.originalTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
          m.imdbId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.director && m.director.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (m.language && m.language.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (m.genres && m.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())))
      )
    : movies;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      isDarkMode ? 'bg-[#0a0a0f] text-slate-100' : 'bg-slate-950 text-slate-100'
    }`}>
      {/* Top Fixed Navbar */}
      <Navbar
        movies={movies}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        watchlistCount={watchlistCount}
        watchedCount={watchedCount}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        currentUser={currentUser}
        onSignOut={() => authService.signOut()}
        onOpenAutoImport={() => setIsAutoImportOpen(true)}
        onOpenCinePedia={() => setIsCinePediaOpen(true)}
        onSyncStarted={handleSyncCompleted}
        onSelectMovie={(m) => setSelectedMovie(m)}
        onOpenAvatarSelector={() => setIsAvatarSelectorOpen(true)}
      />

      {/* Sync Toast Notification */}
      {syncToastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 shadow-2xl backdrop-blur-md flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Check className="w-4 h-4" />
          </div>
          <p className="text-xs font-semibold">{syncToastMessage}</p>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-24 lg:pb-8">
        {activeTab === 'home' && (
          <HomeView
            movies={displayedMovies}
            watchlistCount={watchlistCount}
            watchedCount={watchedCount}
            lastWatchedMovie={lastWatchedMovie}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleWatched={handleToggleWatched}
            onRate={handleRate}
            onShareMovie={(m) => setShareMovieTarget(m)}
            onWatchTrailer={(trailerId) => setActiveTrailerId(trailerId)}
          />
        )}

        {activeTab === 'timeline' && (
          <UniverseTimelineView
            movies={movies}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleWatched={handleToggleWatched}
            onRate={handleRate}
            onShareMovie={(m) => setShareMovieTarget(m)}
          />
        )}

        {activeTab === 'watched' && (
          <WatchedView
            movies={movies}
            watchHistory={dbState.watchHistory}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleWatched={handleToggleWatched}
            onRate={handleRate}
          />
        )}

        {activeTab === 'watchlist' && (
          <WatchlistView
            movies={movies.filter(m => m.isWatchlist)}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleWatched={handleToggleWatched}
            onRate={handleRate}
            onDelete={handleDeleteFromWatchlist}
          />
        )}

        {activeTab === 'cinespace' && (
          <CineSpaceSocialView
            currentUser={currentUser}
            allMovies={movies}
            onSelectMovie={(m) => setSelectedMovie(m)}
          />
        )}

        {activeTab === 'communities' && (
          <CommunitiesView
            currentUser={currentUser}
            allMovies={movies}
            onSelectMovie={(m) => setSelectedMovie(m)}
          />
        )}

        {activeTab === 'friends' && (
          <FriendsView
            currentUser={currentUser}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleWatched={handleToggleWatched}
          />
        )}

        {activeTab === 'franchises' && (
          <FranchisesView
            franchises={franchises}
            movies={movies}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleWatched={handleToggleWatched}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            movies={movies}
            onSelectMovie={(m) => setSelectedMovie(m)}
          />
        )}
      </main>

      {/* Movie Details Modal */}
      {selectedMovie && (
        <MovieDetailsModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onToggleWatchlist={handleToggleWatchlist}
          onToggleWatched={handleToggleWatched}
          onRate={handleRate}
          onWatchTrailer={(trailerId) => setActiveTrailerId(trailerId)}
          onShareMovie={(m) => setShareMovieTarget(m)}
        />
      )}

      {/* Video Trailer Modal */}
      {activeTrailerId && (
        <TrailerModal
          youtubeId={activeTrailerId}
          onClose={() => setActiveTrailerId(null)}
        />
      )}

      {/* Share Movie with Friends Modal */}
      {shareMovieTarget && (
        <ShareMovieModal
          movie={shareMovieTarget}
          isOpen={!!shareMovieTarget}
          onClose={() => setShareMovieTarget(null)}
          senderName={currentUser.displayName}
          senderAvatar={currentUser.avatarUrl}
          senderFriendCode={currentUser.friendCode}
        />
      )}

      {/* CinePedia AI Fact-Checker Modal */}
      <CinePediaModal
        isOpen={isCinePediaOpen}
        onClose={() => setIsCinePediaOpen(false)}
        onSelectMovie={(m) => {
          setIsCinePediaOpen(false);
          setSelectedMovie(m);
        }}
      />

      {/* Auto-Import / Scraper Modal */}
      <AddMovieAutoImportModal
        isOpen={isAutoImportOpen}
        onClose={() => setIsAutoImportOpen(false)}
        onAddMovie={handleAddMovie}
      />

      {/* Character Profile Avatar Selector Modal */}
      <AvatarSelectorModal
        isOpen={isAvatarSelectorOpen}
        onClose={() => setIsAvatarSelectorOpen(false)}
        currentUser={currentUser}
        onAvatarUpdated={() => setCurrentUser(authService.getCurrentUser())}
      />
    </div>
  );
};
