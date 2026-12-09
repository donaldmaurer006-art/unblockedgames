import { useEffect, useMemo, useState } from 'react';
import { Play, Search, Shuffle, Star, X } from 'lucide-react';
import { GameArtwork } from './components/GameArtwork.jsx';
import { GamePlayer } from './components/GamePlayer.jsx';
import { JsonLibraryModal } from './components/JsonLibraryModal.jsx';

const CATEGORIES = ['All', 'Arcade', 'Puzzle', 'Action', 'Strategy'];

const FAVORITES_KEY = 'deskplay_favorites';
const RECENT_KEY = 'deskplay_recent';
const CUSTOM_GAMES_KEY = 'deskplay_custom_games';

function readStorageArray(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [baseGames, setBaseGames] = useState([]);
  const [customGames, setCustomGames] = useState(() =>
    readStorageArray(CUSTOM_GAMES_KEY, [])
  );
  const [favorites, setFavorites] = useState(() =>
    readStorageArray(FAVORITES_KEY, [])
  );
  const [recentIds, setRecentIds] = useState(() =>
    readStorageArray(RECENT_KEY, [])
  );

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [navView, setNavView] = useState('library');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGame, setActiveGame] = useState(null);
  const [showJsonModal, setShowJsonModal] = useState(false);

  const fetchCatalog = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/games.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid catalog format');
      setBaseGames(data);
    } catch {
      setLoadError('Unable to load games.json catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
  }, [recentIds]);

  useEffect(() => {
    localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(customGames));
  }, [customGames]);

  const allGames = useMemo(() => [...baseGames, ...customGames], [baseGames, customGames]);

  const featuredGame = useMemo(() => {
    return allGames.find((g) => g.featured) ?? allGames[0] ?? null;
  }, [allGames]);

  const filteredGames = useMemo(() => {
    let pool = allGames;

    if (navView === 'favorites') {
      pool = allGames.filter((g) => favorites.includes(g.id));
    } else if (navView === 'recent') {
      const byId = new Map(allGames.map((g) => [g.id, g]));
      pool = recentIds.map((id) => byId.get(id)).filter(Boolean);
    }

    if (selectedCategory !== 'All') {
      pool = pool.filter((g) => g.category === selectedCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      pool = pool.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
      );
    }

    return pool;
  }, [allGames, navView, favorites, recentIds, selectedCategory, searchQuery]);

  const openGame = (game) => {
    setActiveGame(game);
    setRecentIds((prev) => [game.id, ...prev.filter((id) => id !== game.id)].slice(0, 12));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRandomGame = () => {
    if (allGames.length === 0) return;
    const candidates = activeGame ? allGames.filter((g) => g.id !== activeGame.id) : allGames;
    const pool = candidates.length > 0 ? candidates : allGames;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openGame(pick);
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddCustomGame = (game) => {
    setCustomGames((prev) => [...prev, game]);
  };

  const handleRemoveCustomGame = (id) => {
    setCustomGames((prev) => prev.filter((g) => g.id !== id));
    if (activeGame?.id === id) setActiveGame(null);
  };

  const showFeaturedSpotlight =
    !activeGame &&
    !loading &&
    !loadError &&
    navView === 'library' &&
    selectedCategory === 'All' &&
    !searchQuery.trim() &&
    featuredGame !== null;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-100">
      <header className="border-b border-slate-800/80 bg-[#0B1120]/95 sticky top-0 z-30 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              setActiveGame(null);
              setNavView('library');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-sm"
          >
            DeskPlay
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary">
            <button
              type="button"
              onClick={() => {
                setActiveGame(null);
                setNavView('library');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                !activeGame && navView === 'library'
                  ? 'border-amber-500 text-slate-50'
                  : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-600'
              }`}
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveGame(null);
                setNavView('favorites');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                !activeGame && navView === 'favorites'
                  ? 'border-amber-500 text-slate-50'
                  : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-600'
              }`}
            >
              Favorites
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveGame(null);
                setNavView('recent');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                !activeGame && navView === 'recent'
                  ? 'border-amber-500 text-slate-50'
                  : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-600'
              }`}
            >
              Recent
            </button>
            <button
              type="button"
              onClick={() => setShowJsonModal(true)}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-600 transition-colors cursor-pointer"
            >
              JSON Catalog
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRandomGame}
              disabled={allGames.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Random Game</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeGame ? (
          <GamePlayer
            game={activeGame}
            otherGames={allGames.filter((g) => g.id !== activeGame.id)}
            isFavorite={favorites.includes(activeGame.id)}
            onToggleFavorite={toggleFavorite}
            onBack={() => setActiveGame(null)}
            onSelectGame={openGame}
          />
        ) : (
          <div className="space-y-10">
            {showFeaturedSpotlight && featuredGame && (
              <section
                aria-label="Featured Game"
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch bg-[#131C2E] border border-slate-800 rounded-2xl p-5 sm:p-7"
              >
                <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                  <div>
                    <div className="text-xs font-medium text-amber-400 mb-2">
                      Featured Arcade · {featuredGame.category}
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance leading-tight">
                      {featuredGame.title}
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                      {featuredGame.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => openGame(featuredGame)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
                    >
                      <Play className="w-4 h-4 fill-slate-950" aria-hidden="true" />
                      <span>Play {featuredGame.title}</span>
                    </button>
                    <span className="text-xs text-slate-400">
                      {featuredGame.controls}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <button
                    type="button"
                    onClick={() => openGame(featuredGame)}
                    className="group block w-full h-full min-h-[220px] rounded-xl overflow-hidden border border-slate-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                    aria-label={`Launch ${featuredGame.title}`}
                  >
                    <GameArtwork
                      game={featuredGame}
                      className="lg:h-full transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </button>
                </div>
              </section>
            )}

            <section aria-label="Game Library">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-1 p-1 bg-[#131C2E] border border-slate-800 rounded-lg overflow-x-auto">
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  <div className="md:hidden flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setNavView(navView === 'favorites' ? 'library' : 'favorites')}
                      className={`px-3 py-2 rounded-lg border whitespace-nowrap ${
                        navView === 'favorites'
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-400'
                          : 'bg-[#131C2E] border-slate-800 text-slate-300'
                      }`}
                    >
                      Favorites
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJsonModal(true)}
                      className="px-3 py-2 rounded-lg border bg-[#131C2E] border-slate-800 text-slate-300 whitespace-nowrap"
                    >
                      JSON
                    </button>
                  </div>

                  <div className="relative flex-1 sm:w-64">
                    <Search
                      className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search games..."
                      aria-label="Search games"
                      className="w-full pl-9 pr-8 py-2 text-sm bg-[#131C2E] border border-slate-800 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-slate-100">
                  {navView === 'favorites'
                    ? 'Saved Favorites'
                    : navView === 'recent'
                    ? 'Recently Played'
                    : selectedCategory === 'All'
                    ? 'All Unblocked Games'
                    : `${selectedCategory} Games`}
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {filteredGames.length} {filteredGames.length === 1 ? 'game' : 'games'}
                </span>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-[#131C2E] border border-slate-800 rounded-xl overflow-hidden animate-pulse"
                    >
                      <div className="aspect-4/3 bg-slate-800/70" />
                      <div className="p-4 space-y-2.5">
                        <div className="h-4 w-2/3 bg-slate-800 rounded" />
                        <div className="h-3 w-1/2 bg-slate-800/70 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadError ? (
                <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-8 text-center space-y-3">
                  <p className="text-sm text-slate-300">{loadError}</p>
                  <button
                    type="button"
                    onClick={fetchCatalog}
                    className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredGames.length === 0 ? (
                <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-10 text-center space-y-3">
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    No matching games found
                  </h3>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    {navView === 'favorites'
                      ? 'Star any game card to save it to your Favorites.'
                      : navView === 'recent'
                      ? 'Launch any game to start building your recent play history.'
                      : 'Try clearing your search or switching back to All categories.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setNavView('library');
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 cursor-pointer"
                  >
                    Browse All Games
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredGames.map((game) => {
                    const isFav = favorites.includes(game.id);
                    return (
                      <article
                        key={game.id}
                        className="group bg-[#131C2E] border border-slate-800 rounded-xl overflow-hidden hover:border-slate-600 transition-colors flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() => openGame(game)}
                          className="relative aspect-4/3 w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                          aria-label={`Play ${game.title}`}
                        >
                          <GameArtwork
                            game={game}
                            className="transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => openGame(game)}
                                className="font-display text-base font-bold text-slate-50 hover:text-amber-400 transition-colors text-left truncate cursor-pointer"
                              >
                                {game.title}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleFavorite(game.id)}
                                aria-label={isFav ? `Remove ${game.title} from favorites` : `Favorite ${game.title}`}
                                aria-pressed={isFav}
                                className="p-1 text-slate-400 hover:text-amber-400 transition-colors shrink-0 cursor-pointer"
                              >
                                <Star
                                  className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`}
                                />
                              </button>
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 truncate">
                              <span>{game.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{game.controls}</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                            {game.description}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>DeskPlay · Standalone HTML, CSS &amp; JS Iframe Arcade</span>
          <button
            type="button"
            onClick={() => setShowJsonModal(true)}
            className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            View or Edit games.json
          </button>
        </div>
      </footer>

      {showJsonModal && (
        <JsonLibraryModal
          games={allGames}
          onClose={() => setShowJsonModal(false)}
          onAddCustomGame={handleAddCustomGame}
          onRemoveCustomGame={handleRemoveCustomGame}
        />
      )}
    </div>
  );
}
