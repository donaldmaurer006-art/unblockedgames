import { useState } from 'react';
import { Copy, Check, Download, Plus, Trash2, X } from 'lucide-react';
import { buildIframeSnippet, extractIframeSrc } from '../utils/game.js';

const CATEGORIES = ['Arcade', 'Puzzle', 'Action', 'Strategy'];

export function JsonLibraryModal({
  games,
  onClose,
  onAddCustomGame,
  onRemoveCustomGame,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [controls, setControls] = useState('');
  const [description, setDescription] = useState('');
  const [iframeInput, setIframeInput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const exportJson = JSON.stringify(
    games.map(({ isCustom: _ignored, ...rest }) => rest),
    null,
    2
  );

  const handleAdd = (e) => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Enter a game title.');
      return;
    }

    const src = extractIframeSrc(iframeInput);
    if (!src) {
      setError('Paste a valid <iframe> tag or an http(s) / local /games/ URL.');
      return;
    }

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newGame = {
      id: `${slug || 'custom-game'}-${Date.now().toString(36)}`,
      title: cleanTitle,
      category,
      controls: controls.trim() || 'Keyboard & Mouse',
      description: description.trim() || 'Custom iframe game added to your local catalog.',
      thumbnail: '',
      aspectRatio: '16/9',
      featured: false,
      iframe: buildIframeSnippet(src, cleanTitle),
      isCustom: true,
    };

    onAddCustomGame(newGame);
    setTitle('');
    setControls('');
    setDescription('');
    setIframeInput('');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access unavailable in this browser context.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'games.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const customGames = games.filter((g) => g.isCustom);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="json-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[88vh] bg-[#131C2E] border border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 id="json-modal-title" className="font-display text-lg font-bold text-slate-50">
              Iframe JSON Catalog
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Every game is stored as an iframe entry in <span className="font-mono text-slate-300">public/games.json</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalog modal"
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800 overflow-y-auto">
          <div className="p-6">
            <h3 className="font-display text-base font-semibold text-slate-100 mb-4">
              Add Game Iframe
            </h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label htmlFor="game-title" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Game Title
                </label>
                <input
                  id="game-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Retro Runner"
                  className="w-full px-3 py-2 text-sm bg-[#0B1120] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="game-category" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    id="game-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="game-controls" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Controls
                  </label>
                  <input
                    id="game-controls"
                    type="text"
                    value={controls}
                    onChange={(e) => setControls(e.target.value)}
                    placeholder="WASD / Mouse"
                    className="w-full px-3 py-2 text-sm bg-[#0B1120] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="game-iframe" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Iframe Tag or URL
                </label>
                <textarea
                  id="game-iframe"
                  rows={3}
                  value={iframeInput}
                  onChange={(e) => setIframeInput(e.target.value)}
                  placeholder='<iframe src="/games/grid-viper.html" allowfullscreen></iframe>'
                  className="w-full px-3 py-2 text-xs font-mono bg-[#0B1120] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label htmlFor="game-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Short Description
                </label>
                <input
                  id="game-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional one-line overview"
                  className="w-full px-3 py-2 text-sm bg-[#0B1120] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add to Library</span>
              </button>
            </form>

            {customGames.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-800">
                <h4 className="text-xs font-semibold text-slate-400 mb-2.5">
                  Custom Added Games ({customGames.length})
                </h4>
                <ul className="space-y-2">
                  {customGames.map((g) => (
                    <li
                      key={g.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 bg-[#0B1120] border border-slate-800 rounded-lg text-xs"
                    >
                      <span className="text-slate-200 font-medium truncate">{g.title}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomGame(g.id)}
                        aria-label={`Remove ${g.title}`}
                        className="text-slate-400 hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="p-6 flex flex-col min-h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-semibold text-slate-100">
                games.json Preview
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 bg-[#0B1120] border border-slate-700 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 bg-[#0B1120] border border-slate-700 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
              </div>
            </div>
            <pre className="flex-1 p-4 bg-[#0B1120] border border-slate-800 rounded-lg text-xs font-mono text-slate-300 overflow-auto max-h-[420px] leading-relaxed">
              {exportJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
