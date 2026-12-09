import { useState } from 'react';

function ProceduralGameSvg({ game }) {
  if (game.id === 'hexa-defense') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
        <rect width="400" height="300" fill="#131c2e" />
        <path
          d="M 0 85 H 120 V 225 H 280 V 85 H 400"
          fill="none"
          stroke="#1e293b"
          strokeWidth="44"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 0 85 H 120 V 225 H 280 V 85 H 400"
          fill="none"
          stroke="#334155"
          strokeWidth="2"
          strokeDasharray="8 8"
        />
        <circle cx="175" cy="145" r="46" fill="none" stroke="rgba(245,158,11,0.22)" strokeWidth="1.5" />
        <circle cx="175" cy="145" r="14" fill="#f59e0b" />
        <circle cx="330" cy="145" r="40" fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth="1.5" />
        <circle cx="330" cy="145" r="14" fill="#38bdf8" />
        <circle cx="95" cy="85" r="9" fill="#ea580c" />
        <circle cx="210" cy="225" r="9" fill="#ea580c" />
        <circle cx="255" cy="225" r="9" fill="#7dd3fc" />
      </svg>
    );
  }

  if (game.id === 'paddle-pong') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
        <rect width="400" height="300" fill="#131c2e" />
        <line x1="200" y1="20" x2="200" y2="280" stroke="#334155" strokeWidth="2" strokeDasharray="8 10" />
        <rect x="34" y="88" width="14" height="92" rx="6" fill="#f8fafc" />
        <rect x="352" y="122" width="14" height="92" rx="6" fill="#38bdf8" />
        <line x1="120" y1="185" x2="242" y2="128" stroke="rgba(245,158,11,0.35)" strokeWidth="3" strokeDasharray="5 5" />
        <circle cx="248" cy="125" r="10" fill="#f59e0b" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
      <rect width="400" height="300" fill="#131c2e" />
      <g stroke="#1e293b" strokeWidth="1">
        <line x1="0" y1="75" x2="400" y2="75" />
        <line x1="0" y1="150" x2="400" y2="150" />
        <line x1="0" y1="225" x2="400" y2="225" />
        <line x1="100" y1="0" x2="100" y2="300" />
        <line x1="200" y1="0" x2="200" y2="300" />
        <line x1="300" y1="0" x2="300" y2="300" />
      </g>
      <rect x="148" y="98" width="104" height="104" rx="18" fill="#1e293b" stroke="#334155" strokeWidth="2" />
      <polygon points="186,126 186,174 226,150" fill="#f59e0b" />
    </svg>
  );
}

export function GameArtwork({ game, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!game.thumbnail || imgFailed) {
    return (
      <div className={`w-full h-full bg-[#131c2e] overflow-hidden ${className}`}>
        <ProceduralGameSvg game={game} />
      </div>
    );
  }

  return (
    <img
      src={game.thumbnail}
      alt={`${game.title} cover artwork`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
