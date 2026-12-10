import React, { useState } from 'react';
import { SubjectArtworkKey } from '../types/hogwarts';

export const HERO_ILLUSTRATION_URL = '/src/assets/images/hero_hogwarts_hall_1796928228156.jpg';

const ILLUSTRATED_SUBJECTS: Partial<Record<SubjectArtworkKey, { src: string; alt: string }>> = {
  potions: {
    src: '/src/assets/images/subject_potions_dungeon_1796928230606.jpg',
    alt: 'Masmorra de Poções com caldeirões de cobre e frascos de vidro',
  },
  dada: {
    src: '/src/assets/images/subject_dada_gallery_1796928227899.jpg',
    alt: 'Sala de Defesa Contra as Artes das Trevas sob luar gótico e lanternas',
  },
  astronomy: {
    src: '/src/assets/images/subject_astronomy_tower_1796928231078.jpg',
    alt: 'Torre de Astronomia à meia-noite com telescópios de latão e esfera armilar',
  },
  herbology: {
    src: '/src/assets/images/subject_herbology_greenhouse_1796928231064.jpg',
    alt: 'Estufa vitoriana de Herbologia ao entardecer com plantas mágicas iluminadas',
  },
  transfiguration: {
    src: '/src/assets/images/subject_transfiguration_charms_1796928231494.jpg',
    alt: 'Sala abobadada de Transfiguração com grimórios, ampulheta e pergaminhos',
  },
};

function CanonicalSubjectSvg({ artworkKey }: { artworkKey: SubjectArtworkKey }) {
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full object-cover"
      role="img"
      aria-label={`Ilustração vetorial de ${artworkKey}`}
    >
      <defs>
        <radialGradient id={`bg-${artworkKey}`} cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#2B080A" />
          <stop offset="65%" stopColor="#160D0E" />
          <stop offset="100%" stopColor="#0A0808" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#bg-${artworkKey})`} />
      {/* Subtle architectural gothic frame matching ACCIO gold & copper */}
      <rect x="16" y="16" width="368" height="268" fill="none" stroke="#9E4F1C" strokeWidth="1" opacity="0.55" />
      <rect x="22" y="22" width="356" height="256" fill="none" stroke="#D89B35" strokeWidth="0.7" opacity="0.35" />
      <path d="M 16 42 L 42 16 M 358 16 L 384 42 M 16 258 L 42 284 M 358 284 L 384 258" stroke="#D89B35" strokeWidth="1.2" opacity="0.6" />
      <circle cx="200" cy="150" r="88" fill="none" stroke="#9E4F1C" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.55" />
      <circle cx="200" cy="150" r="74" fill="none" stroke="#D89B35" strokeWidth="1.5" opacity="0.45" />

      {artworkKey === 'charms' && (
        <g>
          {/* Wand casting Leviosa arcs and feathered quill */}
          <line x1="125" y1="205" x2="245" y2="115" stroke="#D89B35" strokeWidth="6" strokeLinecap="round" />
          <line x1="125" y1="205" x2="155" y2="182" stroke="#9E4F1C" strokeWidth="9" strokeLinecap="round" />
          <path d="M 248 112 C 272 95 292 120 270 142 C 254 158 232 146 244 128" fill="none" stroke="#F5D276" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 178 112 C 202 72 252 68 278 96" fill="none" stroke="#F5D276" strokeWidth="1.8" strokeDasharray="4 4" />
          <polygon points="262,88 266,99 278,103 266,107 262,118 258,107 246,103 258,99" fill="#F5D276" />
          <polygon points="175,92 178,100 186,103 178,106 175,114 172,106 164,103 172,100" fill="#D89B35" />
        </g>
      )}

      {artworkKey === 'history' && (
        <g>
          {/* Hourglass, parchment scroll & quill */}
          <path d="M 164 92 L 236 92 L 236 102 L 208 148 L 236 196 L 236 208 L 164 208 L 164 196 L 192 148 L 164 102 Z" fill="none" stroke="#D89B35" strokeWidth="3" />
          <line x1="154" y1="92" x2="246" y2="92" stroke="#F5D276" strokeWidth="4" strokeLinecap="round" />
          <line x1="154" y1="208" x2="246" y2="208" stroke="#F5D276" strokeWidth="4" strokeLinecap="round" />
          <polygon points="178,112 222,112 200,144" fill="#9E4F1C" opacity="0.85" />
          <polygon points="200,162 224,200 176,200" fill="#F5D276" opacity="0.85" />
          <line x1="200" y1="146" x2="200" y2="196" stroke="#F5D276" strokeWidth="1.5" strokeDasharray="2 3" />
        </g>
      )}

      {artworkKey === 'flying' && (
        <g>
          {/* Golden winged crest & classic broom silhouette */}
          <line x1="114" y1="176" x2="262" y2="128" stroke="#D89B35" strokeWidth="5" strokeLinecap="round" />
          <path d="M 254 130 L 296 104 L 290 124 L 304 128 L 266 142 Z" fill="#9E4F1C" stroke="#F5D276" strokeWidth="1.4" />
          <circle cx="198" cy="148" r="14" fill="#D89B35" stroke="#F5D276" strokeWidth="2" />
          <path d="M 184 146 C 154 122 126 116 112 128 C 132 134 148 142 162 152" fill="none" stroke="#F5D276" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 212 146 C 242 122 270 116 284 128 C 264 134 248 142 234 152" fill="none" stroke="#F5D276" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {artworkKey === 'creatures' && (
        <g>
          {/* Heraldic Wing & Talon Crest */}
          <path d="M 140 198 C 145 142 178 104 226 94 C 214 114 212 132 230 144 C 204 148 192 162 198 184 C 176 178 158 184 140 198 Z" fill="#D89B35" opacity="0.22" stroke="#F5D276" strokeWidth="2.2" />
          <path d="M 164 202 C 188 182 216 176 254 180" fill="none" stroke="#D89B35" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 186 124 C 218 112 246 118 264 138" fill="none" stroke="#9E4F1C" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="246,102 250,112 260,116 250,120 246,130 242,120 232,116 242,112" fill="#F5D276" />
        </g>
      )}

      {artworkKey === 'divination' && (
        <g>
          {/* Crystal Ball & Crescent Moon */}
          <circle cx="200" cy="140" r="44" fill="#2B080A" stroke="#F5D276" strokeWidth="2.4" />
          <path d="M 176 126 A 32 32 0 0 1 218 114" fill="none" stroke="#F5D276" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <path d="M 174 152 C 190 138 210 160 226 144" fill="none" stroke="#D89B35" strokeWidth="2" opacity="0.85" />
          <path d="M 166 198 L 234 198 L 222 184 L 178 184 Z" fill="#9E4F1C" stroke="#D89B35" strokeWidth="1.8" />
          <path d="M 154 206 L 246 206" stroke="#F5D276" strokeWidth="3" strokeLinecap="round" />
          <circle cx="200" cy="140" r="6" fill="#F5D276" opacity="0.9" />
        </g>
      )}

      {artworkKey === 'muggle_studies' && (
        <g>
          {/* Compass, Mechanical Gear & Globe */}
          <circle cx="200" cy="150" r="46" fill="none" stroke="#D89B35" strokeWidth="2.5" />
          <ellipse cx="200" cy="150" rx="22" ry="46" fill="none" stroke="#9E4F1C" strokeWidth="1.8" />
          <line x1="154" y1="150" x2="246" y2="150" stroke="#9E4F1C" strokeWidth="1.8" />
          <line x1="162" y1="128" x2="238" y2="128" stroke="#D89B35" strokeWidth="1.2" opacity="0.7" />
          <line x1="162" y1="172" x2="238" y2="172" stroke="#D89B35" strokeWidth="1.2" opacity="0.7" />
          <polygon points="200,90 206,108 200,114 194,108" fill="#F5D276" />
          <polygon points="200,210 206,192 200,186 194,192" fill="#D89B35" />
        </g>
      )}

      {artworkKey === 'arithmancy' && (
        <g>
          {/* Sacred Geometric Seven-Pointed Chart & Numerals */}
          <polygon points="200,88 254,182 146,182" fill="none" stroke="#F5D276" strokeWidth="2.2" />
          <polygon points="200,212 254,118 146,118" fill="none" stroke="#D89B35" strokeWidth="2" />
          <circle cx="200" cy="150" r="24" fill="#2B080A" stroke="#F5D276" strokeWidth="2" />
          <text x="200" y="157" textAnchor="middle" fill="#F5D276" fontFamily="Cinzel, serif" fontSize="22" fontWeight="700">VII</text>
        </g>
      )}

      {artworkKey === 'ancient_runes' && (
        <g>
          {/* Carved Runestone with Elder Futhark Ansuz/Algiz motif */}
          <path d="M 164 206 L 172 104 L 200 84 L 228 104 L 236 206 Z" fill="#1C1212" stroke="#D89B35" strokeWidth="2.6" />
          <line x1="200" y1="112" x2="200" y2="188" stroke="#F5D276" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="200" y1="142" x2="176" y2="118" stroke="#F5D276" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="200" y1="142" x2="224" y2="118" stroke="#F5D276" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="200" y1="166" x2="220" y2="152" stroke="#D89B35" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {artworkKey === 'alchemy' && (
        <g>
          {/* Philosopher's Stone — Squared Circle & Triangle */}
          <circle cx="200" cy="150" r="54" fill="none" stroke="#F5D276" strokeWidth="2.4" />
          <polygon points="200,98 246,178 154,178" fill="none" stroke="#D89B35" strokeWidth="2.2" />
          <rect x="172" y="122" width="56" height="56" fill="none" stroke="#9E4F1C" strokeWidth="2" />
          <circle cx="200" cy="150" r="18" fill="#2B080A" stroke="#F5D276" strokeWidth="2.2" />
          <circle cx="200" cy="150" r="5" fill="#F5D276" />
        </g>
      )}

      {artworkKey === 'apparition' && (
        <g>
          {/* Concentric 3D Apparition Rings — Destination, Determination, Deliberation */}
          <ellipse cx="200" cy="150" rx="64" ry="26" fill="none" stroke="#D89B35" strokeWidth="2.2" />
          <ellipse cx="200" cy="150" rx="64" ry="26" fill="none" stroke="#9E4F1C" strokeWidth="2" transform="rotate(60 200 150)" />
          <ellipse cx="200" cy="150" rx="64" ry="26" fill="none" stroke="#F5D276" strokeWidth="2" transform="rotate(120 200 150)" />
          <polygon points="200,134 208,150 200,166 192,150" fill="#F5D276" />
        </g>
      )}

      {(artworkKey === 'potions' ||
        artworkKey === 'dada' ||
        artworkKey === 'astronomy' ||
        artworkKey === 'herbology' ||
        artworkKey === 'transfiguration') && (
        <g>
          {/* Fallback emblem if raster fails */}
          <polygon points="200,96 212,138 254,150 212,162 200,204 188,162 146,150 188,138" fill="#D89B35" />
          <circle cx="200" cy="150" r="18" fill="#2B080A" stroke="#F5D276" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

interface SubjectArtworkProps {
  artworkKey: SubjectArtworkKey;
  title: string;
  className?: string;
}

export const SubjectArtwork: React.FC<SubjectArtworkProps> = ({
  artworkKey,
  title,
  className = 'w-full h-44',
}) => {
  const [imgError, setImgError] = useState(false);
  const raster = ILLUSTRATED_SUBJECTS[artworkKey];

  return (
    <div className={`relative overflow-hidden bg-[#141010] ${className}`}>
      {raster && !imgError ? (
        <img
          src={raster.src}
          alt={`${title} — ${raster.alt}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <CanonicalSubjectSvg artworkKey={artworkKey} />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0808]/90 via-[#0A0808]/20 to-transparent" />
    </div>
  );
};
