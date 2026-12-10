import React from 'react';

export interface AccioPalette {
  sealBg: string;
  sealStrokeOuter: string;
  sealStrokeHighlight: string;
  sealStrokeInner: string;
  innerRingPrimary: string;
  innerRingSecondary: string;
  lightGold: string;
  gold: string;
  copper: string;
  textPrimary: string;
  textSecondary: string;
}

export const ACCIO_OFFICIAL_PALETTE: AccioPalette = {
  sealBg: '#2B080A',
  sealStrokeOuter: '#D89B35',
  sealStrokeHighlight: '#F5D276',
  sealStrokeInner: '#9E4F1C',
  innerRingPrimary: '#D89B35',
  innerRingSecondary: '#9E4F1C',
  lightGold: '#F5D276',
  gold: '#D89B35',
  copper: '#9E4F1C',
  textPrimary: '#F5D276',
  textSecondary: '#D89B35',
};

export const ACCIO_MONO_GOLD_PALETTE: AccioPalette = {
  sealBg: 'none',
  sealStrokeOuter: '#D89B35',
  sealStrokeHighlight: '#F5D276',
  sealStrokeInner: '#D89B35',
  innerRingPrimary: '#D89B35',
  innerRingSecondary: '#D89B35',
  lightGold: '#F5D276',
  gold: '#D89B35',
  copper: '#B47924',
  textPrimary: '#F5D276',
  textSecondary: '#D89B35',
};

export type AccioLogoVariant = 'icon' | 'horizontal' | 'vertical';
export type AccioColorway = 'solid-4' | 'mono-gold';

interface EmblemLayersProps {
  palette: AccioPalette;
  transform?: string;
}

function EmblemLayers({ palette: e, transform }: EmblemLayersProps) {
  const hasSealBg = e.sealBg !== 'none';
  return (
    <g transform={transform}>
      <g id="fundo-selo">
        <circle cx="300" cy="300" r="274" fill={hasSealBg ? e.sealBg : 'transparent'} />
        {hasSealBg && (
          <circle
            cx="300"
            cy="300"
            r="246"
            fill="none"
            stroke={e.copper}
            strokeWidth="1.2"
            opacity="0.45"
          />
        )}
      </g>
      <g id="aneis-externos">
        <circle cx="300" cy="300" r="268" fill="none" stroke={e.sealStrokeOuter} strokeWidth="6.5" />
        <circle cx="300" cy="300" r="257" fill="none" stroke={e.sealStrokeInner} strokeWidth="2.4" />
        <path
          d="M 68 166 A 268 268 0 0 1 178 60"
          fill="none"
          stroke={e.sealStrokeHighlight}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M 532 434 A 268 268 0 0 1 422 540"
          fill="none"
          stroke={e.sealStrokeHighlight}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M 520 144 A 268 268 0 0 1 564 252"
          fill="none"
          stroke={e.sealStrokeHighlight}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <g id="aneis-internos">
        <path
          d="M 270 132 A 168 168 0 0 0 154 382"
          fill="none"
          stroke={e.innerRingPrimary}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M 232 145 A 168 168 0 0 0 144 236"
          fill="none"
          stroke={e.lightGold}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M 330 132 A 168 168 0 0 1 446 382"
          fill="none"
          stroke={e.innerRingPrimary}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M 358 142 A 168 168 0 0 1 416 178"
          fill="none"
          stroke={e.lightGold}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 262 158 A 142 142 0 0 0 164 342"
          fill="none"
          stroke={e.innerRingSecondary}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 338 158 A 142 142 0 0 1 436 342"
          fill="none"
          stroke={e.innerRingSecondary}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 208 410 A 142 142 0 0 0 278 440"
          fill="none"
          stroke={e.innerRingSecondary}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M 322 440 A 142 142 0 0 0 388 412"
          fill="none"
          stroke={e.innerRingSecondary}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </g>
      <g id="haste-central">
        <polygon points="300,148 302.6,296 304.2,448 300,456 295.8,448 297.4,296" fill={e.gold} />
        <polygon points="300,148 300,456 295.8,448 297.4,296" fill={e.lightGold} />
        <path
          fillRule="evenodd"
          d="M 300 444 L 315 478 L 300 534 L 285 478 Z M 300 462 L 306.5 478 L 300 494 L 293.5 478 Z"
          fill={e.gold}
        />
        <path
          fillRule="evenodd"
          d="M 300 444 L 300 462 L 293.5 478 L 300 494 L 300 534 L 285 478 Z"
          fill={e.lightGold}
        />
        <polygon points="300,494 306.5,478 315,478 300,534" fill={e.copper} />
      </g>
      <g id="monograma-a">
        <path
          d="M 300 162 L 292 184 L 214 356 C 194 398 164 424 118 436 C 154 422 178 394 196 352 L 284 176 L 300 156 Z"
          fill={e.gold}
        />
        <path
          d="M 300 156 L 284 176 L 196 352 C 178 394 154 422 118 436 C 148 418 171 388 189 348 L 280 172 Z"
          fill={e.lightGold}
        />
        <path
          d="M 192 384 C 198 402 214 416 236 426 C 216 412 204 398 200 378 Z"
          fill={e.copper}
        />
        <path
          d="M 300 156 L 314 178 L 414 378 C 425 398 442 409 468 413 L 368 413 C 386 409 396 398 386 378 L 294 190 Z"
          fill={e.gold}
        />
        <path
          d="M 300 156 L 314 178 L 414 378 C 425 398 442 409 468 413 L 434 413 C 418 406 406 394 398 376 L 306 184 L 300 172 Z"
          fill={e.lightGold}
        />
        <path
          d="M 294 190 L 306 184 L 398 376 C 406 394 402 406 382 411 L 368 413 C 386 409 396 398 386 378 Z"
          fill={e.copper}
        />
        <polygon points="402,386 434,413 386,413" fill={e.copper} />
        <polygon points="402,386 468,413 434,413" fill={e.gold} />
      </g>
      <g id="barra-curva">
        <path
          d="M 184 320 C 234 280 318 278 382 346 L 372 356 C 314 298 238 292 184 320 Z"
          fill={e.gold}
        />
        <path
          d="M 184 320 C 234 280 318 278 382 346 L 378 350 C 316 286 236 286 184 320 Z"
          fill={e.lightGold}
        />
        <path
          d="M 244 294 C 296 294 342 316 372 356 L 366 360 C 338 322 294 300 244 294 Z"
          fill={e.copper}
        />
      </g>
      <g id="estrelas">
        <polygon points="300,108 324,84 306,108" fill={e.copper} />
        <polygon points="300,108 324,84 300,102" fill={e.gold} />
        <polygon points="300,108 276,84 294,108" fill={e.gold} />
        <polygon points="300,108 276,84 300,102" fill={e.lightGold} />
        <polygon points="300,108 324,132 306,108" fill={e.copper} />
        <polygon points="300,108 324,132 300,114" fill={e.gold} />
        <polygon points="300,108 276,132 294,108" fill={e.gold} />
        <polygon points="300,108 276,132 300,114" fill={e.copper} />
        <polygon points="300,42 307,101 358,108 307,115 300,168 293,115 242,108 293,101" fill={e.gold} />
        <polygon points="300,42 300,108 293,101" fill={e.lightGold} />
        <polygon points="242,108 300,108 293,101" fill={e.lightGold} />
        <polygon points="358,108 300,108 307,101" fill={e.lightGold} />
        <polygon points="300,168 300,108 293,115" fill={e.lightGold} />
        <polygon points="300,108 358,108 307,115" fill={e.copper} />
        <polygon points="300,108 300,168 307,115" fill={e.copper} />
        <polygon points="104,272 109,293 128,298 109,303 104,324 99,303 80,298 99,293" fill={e.gold} />
        <polygon points="104,272 104,298 99,293" fill={e.lightGold} />
        <polygon points="80,298 104,298 99,293" fill={e.lightGold} />
        <polygon points="104,298 128,298 109,303" fill={e.copper} />
        <polygon points="496,272 501,293 520,298 501,303 496,324 491,303 472,298 491,293" fill={e.gold} />
        <polygon points="496,272 496,298 491,293" fill={e.lightGold} />
        <polygon points="472,298 496,298 491,293" fill={e.lightGold} />
        <polygon points="496,298 520,298 501,303" fill={e.copper} />
      </g>
    </g>
  );
}

interface AccioLogoProps {
  variant?: AccioLogoVariant;
  colorway?: AccioColorway;
  className?: string;
}

export const AccioLogo: React.FC<AccioLogoProps> = ({
  variant = 'icon',
  colorway = 'solid-4',
  className = 'w-10 h-10',
}) => {
  const palette = colorway === 'solid-4' ? ACCIO_OFFICIAL_PALETTE : ACCIO_MONO_GOLD_PALETTE;

  if (variant === 'icon') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 600 600"
        className={className}
        role="img"
        aria-label="ACCIO Roleplay — Emblema Oficial"
      >
        <EmblemLayers palette={palette} />
      </svg>
    );
  }

  if (variant === 'horizontal') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1120 400"
        className={className}
        role="img"
        aria-label="ACCIO Roleplay — Logo Horizontal"
      >
        <EmblemLayers palette={palette} transform="translate(32, 20) scale(0.6)" />
        <g id="divisor-horizontal">
          <line x1="428" y1="88" x2="428" y2="312" stroke={palette.copper} strokeWidth="2" />
          <polygon points="428,74 433,82 428,90 423,82" fill={palette.gold} />
          <polygon points="428,310 433,318 428,326 423,318" fill={palette.gold} />
        </g>
        <g id="tipografia-marca">
          <text
            x="472"
            y="206"
            fill={palette.textPrimary}
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            fontSize="108"
            letterSpacing="14"
          >
            ACCIO
          </text>
          <text
            x="478"
            y="264"
            fill={palette.textSecondary}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontWeight="600"
            fontSize="28"
            letterSpacing="13"
          >
            ROLEPLAY
          </text>
          <rect x="478" y="286" width="128" height="3" fill={palette.copper} />
          <polygon points="622,282 628,287.5 622,293 616,287.5" fill={palette.gold} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 600 790"
      className={className}
      role="img"
      aria-label="ACCIO Roleplay — Logo Vertical"
    >
      <EmblemLayers palette={palette} />
      <g id="divisor-vertical">
        <line x1="138" y1="616" x2="278" y2="616" stroke={palette.copper} strokeWidth="2" />
        <line x1="322" y1="616" x2="462" y2="616" stroke={palette.copper} strokeWidth="2" />
        <polygon points="300,606 308,616 300,626 292,616" fill={palette.gold} />
        <polygon points="300,610 304,616 300,622 296,616" fill={palette.lightGold} />
      </g>
      <g id="tipografia-marca">
        <text
          x="300"
          y="702"
          textAnchor="middle"
          fill={palette.textPrimary}
          fontFamily="Cinzel, Georgia, serif"
          fontWeight="700"
          fontSize="78"
          letterSpacing="14"
        >
          ACCIO
        </text>
        <text
          x="300"
          y="748"
          textAnchor="middle"
          fill={palette.textSecondary}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontWeight="600"
          fontSize="22"
          letterSpacing="13"
        >
          ROLEPLAY
        </text>
      </g>
    </svg>
  );
};

export function downloadSvgElement(svgElement: SVGSVGElement | null, filename: string) {
  if (!svgElement) return;
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgElement);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
