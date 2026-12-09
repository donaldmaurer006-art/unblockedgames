import { useRef, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, RotateCw, Star, AlertTriangle } from 'lucide-react';
import { extractIframeSrc } from '../utils/game.js';
import { GameArtwork } from './GameArtwork.jsx';

export function GamePlayer({
  game,
  otherGames,
  isFavorite,
  onToggleFavorite,
  onBack,
  onSelectGame,
}) {
  const stageRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [theaterMode, setTheaterMode] = useState(false);

  const iframeSrc = extractIframeSrc(game.iframe);

  const handleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      await el.requestFullscreen().catch(() => {
        setTheaterMode((prev) => !prev);
      });
    } else {
      setTheaterMode((prev) => !prev);
    }
  };

  return (
    <section aria-label={`Playing ${game.title}`} className="w-full">
      <div className={theaterMode ? 'max-w-[1360px] mx-auto' : 'max-w-5xl mx-auto'}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80 mb-5">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-200 bg-[#131C2E] border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All Games</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-50 truncate">
                {game.title}
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
                <span>{game.category}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{game.controls}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(game.id)}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                isFavorite
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-400'
                  : 'bg-[#131C2E] border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} aria-hidden="true" />
              <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
            </button>

            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-[#131C2E] border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reload</span>
            </button>

            <button
              type="button"
              onClick={() => setTheaterMode((v) => !v)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-[#131C2E] border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              {theaterMode ? <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{theaterMode ? 'Standard' : 'Theater'}</span>
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className="relative w-full aspect-video max-h-[76vh] bg-[#090d16] border border-slate-800 rounded-xl overflow-hidden shadow-2xl"
        >
          {iframeSrc ? (
            <iframe
              key={`${game.id}-${reloadKey}`}
              src={iframeSrc}
              title={game.title}
              allow="fullscreen; autoplay; gamepad"
              allowFullScreen
              className="w-full h-full border-0 block bg-[#0f172a]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center gap-3">
              <AlertTriangle className="w-8 h-8 text-amber-500" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-slate-100">Invalid iframe source</h2>
              <p className="text-sm text-slate-400 max-w-md">
                The iframe entry for {game.title} does not contain a valid local path or http(s) URL.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            {game.description}
          </p>
          <span className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
            Source: {iframeSrc ?? 'unavailable'}
          </span>
        </div>

        {otherGames.length > 0 && (
          <div className="mt-10 pt-8 border-t border-slate-800/80">
            <h2 className="font-display text-lg font-bold text-slate-100 mb-4">
              Switch to another game
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {otherGames.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectGame(item)}
                  className="group text-left bg-[#131C2E] border border-slate-800 rounded-xl overflow-hidden hover:border-slate-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                >
                  <div className="aspect-4/3 overflow-hidden">
                    <GameArtwork
                      game={item}
                      className="transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-3">
                    <div className="font-display text-sm font-semibold text-slate-100 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      {item.category}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
