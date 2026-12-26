import React, { useState } from 'react';

/**
 * Ambient full-page CAD-blueprint SVG background cycling through 4 domain-accurate
 * Wizarding Series collector engineering schematics in 32-second single-shot cycles.
 * Uses true geometric SVG <mask> occlusion (never opaque fake patches).
 */
export const AmbientBlueprints: React.FC = () => {
  const [cycleIndex, setCycleIndex] = useState(0);

  const handleCycleEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setCycleIndex((prev) => (prev + 1) % 4);
    }
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden flex items-center justify-center select-none"
    >
      <div
        key={cycleIndex}
        onAnimationEnd={handleCycleEnd}
        className="animate-blueprint-cycle w-[min(90vw,calc(80vh*1.65))] [@media(max-height:520px)]:w-[min(74vw,calc(76vh*2.27))] max-w-[1260px] text-[#2563EB] dark:text-[#22D3EE] opacity-[0.21] dark:opacity-[0.34]"
      >
        {cycleIndex === 0 && <TimeTurnerBlueprint />}
        {cycleIndex === 1 && <WandCoreBlueprint />}
        {cycleIndex === 2 && <GoldenSnitchBlueprint />}
        {cycleIndex === 3 && <HogwartsExpressBlueprint />}
      </div>
    </div>
  );
};

/* 01. Precision Time-Turner Astrolabe Assembly */
const TimeTurnerBlueprint: React.FC = () => (
  <svg viewBox="0 0 1000 560" fill="none" className="w-full h-auto">
    <defs>
      <mask id="tt-core-occlusion">
        <rect x="0" y="0" width="1000" height="560" fill="white" />
        <circle cx="500" cy="280" r="88" fill="black" />
      </mask>
      <mask id="tt-pivot-occlusion">
        <rect x="0" y="0" width="1000" height="560" fill="white" />
        <rect x="488" y="42" width="24" height="44" rx="4" fill="black" />
        <rect x="488" y="474" width="24" height="44" rx="4" fill="black" />
      </mask>
    </defs>

    {/* Orthographic construction crosshairs & caliper guides */}
    <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.9" strokeDasharray="6 6">
      <line x1="120" y1="280" x2="880" y2="280" />
      <line x1="500" y1="30" x2="500" y2="530" />
      <circle cx="500" cy="280" r="245" />
    </g>

    {/* Dimension callout rails */}
    <g stroke="currentColor" strokeOpacity="0.5" strokeWidth="1">
      <line x1="255" y1="68" x2="745" y2="68" />
      <line x1="255" y1="60" x2="255" y2="76" />
      <line x1="745" y1="60" x2="745" y2="76" />
      <line x1="190" y1="110" x2="190" y2="450" />
      <line x1="182" y1="110" x2="198" y2="110" />
      <line x1="182" y1="450" x2="198" y2="450" />
      <line x1="810" y1="140" x2="860" y2="140" />
      <line x1="810" y1="420" x2="860" y2="420" />
      <line x1="850" y1="140" x2="850" y2="420" />
    </g>

    {/* Outer stationary meridian gimbal */}
    <g mask="url(#tt-pivot-occlusion)" stroke="currentColor" strokeWidth="1.6">
      <circle cx="500" cy="280" r="210" className="blueprint-stroke-trace" />
      <circle cx="500" cy="280" r="196" strokeOpacity="0.6" className="blueprint-stroke-trace" />
    </g>

    {/* Outer gimbal mounting pivots */}
    <g stroke="currentColor" strokeWidth="1.5">
      <rect x="491" y="48" width="18" height="34" rx="3" />
      <rect x="491" y="478" width="18" height="34" rx="3" />
      <circle cx="500" cy="36" r="10" />
      <circle cx="500" cy="36" r="4.5" />
      <circle cx="290" cy="280" r="8" />
      <circle cx="710" cy="280" r="8" />
    </g>

    {/* Rotating astrolabe middle ring with degree notches (occluded around inner core) */}
    <g mask="url(#tt-core-occlusion)">
      <g className="blueprint-spin-cw" stroke="currentColor">
        <circle cx="500" cy="280" r="168" strokeWidth="1.6" />
        <circle cx="500" cy="280" r="154" strokeWidth="1" strokeDasharray="8 6" />
        {Array.from({ length: 24 }).map((_, idx) => {
          const angle = (idx * 15 * Math.PI) / 180;
          const x1 = 500 + Math.cos(angle) * 154;
          const y1 = 280 + Math.sin(angle) * 154;
          const x2 = 500 + Math.cos(angle) * (idx % 3 === 0 ? 174 : 168);
          const y2 = 280 + Math.sin(angle) * (idx % 3 === 0 ? 174 : 168);
          return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1.2" />;
        })}
        <circle cx="500" cy="112" r="5" />
        <circle cx="500" cy="448" r="5" />
        <circle cx="332" cy="280" r="5" />
        <circle cx="668" cy="280" r="5" />
      </g>

      {/* Counter-rotating inner celestial ring */}
      <g className="blueprint-spin-ccw" stroke="currentColor">
        <circle cx="500" cy="280" r="126" strokeWidth="1.4" />
        <circle cx="500" cy="280" r="114" strokeWidth="0.9" strokeDasharray="4 4" />
        <polygon
          points="500,162 602,339 398,339"
          strokeWidth="1.15"
          strokeOpacity="0.65"
        />
      </g>
    </g>

    {/* Precision twin-cone hourglass chamber (centered cleanly inside occlusion mask) */}
    <g stroke="currentColor" strokeWidth="1.6">
      <circle cx="500" cy="280" r="88" className="blueprint-stroke-trace" />
      <circle cx="500" cy="280" r="78" strokeOpacity="0.5" strokeDasharray="3 4" />
      <line x1="464" y1="216" x2="536" y2="216" strokeWidth="2" />
      <line x1="464" y1="344" x2="536" y2="344" strokeWidth="2" />
      <path
        d="M472 216 C472 252, 495 266, 497 280 C495 294, 472 308, 472 344"
        className="blueprint-stroke-trace"
      />
      <path
        d="M528 216 C528 252, 505 266, 503 280 C505 294, 528 308, 528 344"
        className="blueprint-stroke-trace"
      />
      <line x1="500" y1="224" x2="500" y2="336" strokeDasharray="3 5" className="blueprint-dash-flow" />
    </g>

    {/* Side detail projection rings */}
    <g stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1">
      <circle cx="145" cy="280" r="46" strokeDasharray="5 4" />
      <circle cx="145" cy="280" r="24" />
      <circle cx="855" cy="280" r="46" strokeDasharray="5 4" />
      <circle cx="855" cy="280" r="24" />
    </g>
  </svg>
);

/* 02. Collector's Wand & Core Cross-Section Blueprint */
const WandCoreBlueprint: React.FC = () => (
  <svg viewBox="0 0 1000 560" fill="none" className="w-full h-auto">
    <defs>
      <mask id="wand-handle-mask">
        <rect x="0" y="0" width="1000" height="560" fill="white" />
        <path d="M130 250 L360 258 L360 302 L130 310 Z" fill="black" />
      </mask>
    </defs>

    {/* Alignment datum grid */}
    <g stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.9" strokeDasharray="7 6">
      <line x1="60" y1="280" x2="940" y2="280" />
      <line x1="130" y1="145" x2="130" y2="415" />
      <line x1="360" y1="130" x2="360" y2="430" />
      <line x1="875" y1="175" x2="875" y2="385" />
    </g>

    {/* Caliper measurement rails */}
    <g stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1">
      <line x1="130" y1="150" x2="875" y2="150" />
      <line x1="130" y1="142" x2="130" y2="158" />
      <line x1="360" y1="142" x2="360" y2="158" />
      <line x1="875" y1="142" x2="875" y2="158" />
      <line x1="130" y1="410" x2="360" y2="410" />
      <line x1="130" y1="402" x2="130" y2="418" />
      <line x1="360" y1="402" x2="360" y2="418" />
    </g>

    {/* Turned wand shaft outer taper */}
    <g stroke="currentColor" strokeWidth="1.7">
      <path
        d="M360 262 L872 274 C880 274.5, 882 285.5, 872 286 L360 298"
        className="blueprint-stroke-trace"
      />
      {/* Internal cutaway core channel */}
      <line
        x1="158"
        y1="280"
        x2="858"
        y2="280"
        strokeWidth="1.5"
        strokeDasharray="10 6"
        className="blueprint-dash-flow"
      />
      <path
        d="M385 273 L840 277.5 M385 287 L840 282.5"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
    </g>

    {/* Bolster rings & carved ergonomic handle */}
    <g stroke="currentColor" strokeWidth="1.7">
      <path
        d="M130 250 C110 250, 102 264, 102 280 C102 296, 110 310, 130 310 L358 302 L358 258 Z"
        className="blueprint-stroke-trace"
      />
      {/* Pommel ring & cap */}
      <ellipse cx="130" cy="280" rx="8" ry="30" />
      <ellipse cx="148" cy="280" rx="6" ry="29" strokeOpacity="0.6" />
      {/* Twin brass bolster collars */}
      <rect x="342" y="254" width="12" height="52" rx="3" />
      <rect x="358" y="257" width="10" height="46" rx="2" />
      {/* Carved spiral botanical grip flutes */}
      <path d="M168 252 C192 272, 206 288, 224 307" strokeOpacity="0.7" strokeWidth="1.2" />
      <path d="M206 253 C230 272, 244 288, 262 306" strokeOpacity="0.7" strokeWidth="1.2" />
      <path d="M244 254 C268 273, 282 288, 300 304" strokeOpacity="0.7" strokeWidth="1.2" />
      <path d="M282 256 C304 273, 318 287, 334 303" strokeOpacity="0.7" strokeWidth="1.2" />
    </g>

    {/* Radial cross-section callout projections */}
    <g mask="url(#wand-handle-mask)" stroke="currentColor" strokeWidth="1.25">
      <circle cx="245" cy="280" r="108" strokeOpacity="0.25" strokeDasharray="5 5" />
    </g>

    {/* Cross-section A-A (Pommel end) and B-B (Shaft midpoint) */}
    <g stroke="currentColor" strokeWidth="1.35">
      <g className="blueprint-spin-cw">
        <circle cx="640" cy="110" r="42" />
        <circle cx="640" cy="110" r="28" strokeDasharray="4 4" />
        <circle cx="640" cy="110" r="10" />
        <line x1="640" y1="62" x2="640" y2="158" strokeOpacity="0.5" />
        <line x1="592" y1="110" x2="688" y2="110" strokeOpacity="0.5" />
      </g>
      <line x1="640" y1="152" x2="640" y2="268" strokeDasharray="4 4" strokeOpacity="0.5" />

      <g className="blueprint-spin-ccw">
        <circle cx="480" cy="446" r="46" />
        <circle cx="480" cy="446" r="32" strokeDasharray="6 4" />
        <circle cx="480" cy="446" r="14" />
        <line x1="480" y1="394" x2="480" y2="498" strokeOpacity="0.5" />
        <line x1="428" y1="446" x2="532" y2="446" strokeOpacity="0.5" />
      </g>
      <line x1="480" y1="295" x2="480" y2="400" strokeDasharray="4 4" strokeOpacity="0.5" />
    </g>
  </svg>
);

/* 03. Golden Snitch Mechanical Winged Sphere Blueprint */
const GoldenSnitchBlueprint: React.FC = () => (
  <svg viewBox="0 0 1000 560" fill="none" className="w-full h-auto">
    <defs>
      <mask id="snitch-sphere-occlusion">
        <rect x="0" y="0" width="1000" height="560" fill="white" />
        <circle cx="500" cy="300" r="104" fill="black" />
      </mask>
    </defs>

    {/* Symmetry & span axes */}
    <g stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.9" strokeDasharray="6 6">
      <line x1="80" y1="300" x2="920" y2="300" />
      <line x1="500" y1="55" x2="500" y2="505" />
      <line x1="115" y1="150" x2="885" y2="150" />
    </g>

    {/* Articulated filigree wings (occluded cleanly behind central sphere via <mask>) */}
    <g mask="url(#snitch-sphere-occlusion)" stroke="currentColor" strokeWidth="1.55">
      {/* Left wing structural spar + feather ribs */}
      <path
        d="M420 278 C345 190, 225 135, 92 146 C125 204, 178 242, 244 260 C172 262, 134 282, 118 300 C186 312, 258 310, 326 296 C268 320, 232 340, 206 364 C282 356, 354 334, 418 312"
        className="blueprint-stroke-trace"
      />
      <path d="M405 278 C312 208, 212 170, 128 168" strokeOpacity="0.65" strokeWidth="1.1" />
      <path d="M398 286 C305 240, 216 218, 148 220" strokeOpacity="0.6" strokeWidth="1.05" />
      <path d="M394 295 C308 274, 228 270, 152 284" strokeOpacity="0.6" strokeWidth="1.05" />
      <path d="M402 304 C330 310, 272 324, 224 344" strokeOpacity="0.55" strokeWidth="1.05" />

      {/* Right wing structural spar + feather ribs */}
      <path
        d="M580 278 C655 190, 775 135, 908 146 C875 204, 822 242, 756 260 C828 262, 866 282, 882 300 C814 312, 742 310, 674 296 C732 320, 768 340, 794 364 C718 356, 646 334, 582 312"
        className="blueprint-stroke-trace"
      />
      <path d="M595 278 C688 208, 788 170, 872 168" strokeOpacity="0.65" strokeWidth="1.1" />
      <path d="M602 286 C695 240, 784 218, 852 220" strokeOpacity="0.6" strokeWidth="1.05" />
      <path d="M606 295 C692 274, 772 270, 848 284" strokeOpacity="0.6" strokeWidth="1.05" />
      <path d="M598 304 C670 310, 728 324, 776 344" strokeOpacity="0.55" strokeWidth="1.05" />

      {/* Wing hinge rotary pinions */}
      <g className="blueprint-spin-cw">
        <circle cx="392" cy="296" r="18" strokeDasharray="4 3" />
        <circle cx="392" cy="296" r="7" />
      </g>
      <g className="blueprint-spin-ccw">
        <circle cx="608" cy="296" r="18" strokeDasharray="4 3" />
        <circle cx="608" cy="296" r="7" />
      </g>
    </g>

    {/* Central geodesic engraved sphere */}
    <g stroke="currentColor" strokeWidth="1.75">
      <circle cx="500" cy="300" r="104" className="blueprint-stroke-trace" />
      <circle cx="500" cy="300" r="92" strokeOpacity="0.5" strokeDasharray="5 4" />
      <ellipse cx="500" cy="300" rx="104" ry="38" strokeOpacity="0.7" strokeWidth="1.2" />
      <ellipse cx="500" cy="300" rx="44" ry="104" strokeOpacity="0.7" strokeWidth="1.2" />
      <path d="M412 246 C460 278, 540 278, 588 246" strokeOpacity="0.6" strokeWidth="1.2" />
      <path d="M412 354 C460 322, 540 322, 588 354" strokeOpacity="0.6" strokeWidth="1.2" />

      {/* Internal clockwork escapement ring */}
      <g className="blueprint-spin-cw">
        <circle cx="500" cy="300" r="46" strokeWidth="1.35" strokeDasharray="7 5" />
        <circle cx="500" cy="300" r="22" strokeWidth="1.4" />
        <line x1="500" y1="254" x2="500" y2="346" strokeWidth="1.1" />
        <line x1="454" y1="300" x2="546" y2="300" strokeWidth="1.1" />
      </g>
    </g>

    {/* Span & diameter dimension ticks */}
    <g stroke="currentColor" strokeOpacity="0.5" strokeWidth="1">
      <line x1="92" y1="450" x2="908" y2="450" />
      <line x1="92" y1="440" x2="92" y2="460" />
      <line x1="908" y1="440" x2="908" y2="460" />
    </g>
  </svg>
);

/* 04. Hogwarts Express Locomotive & Astronomy Turret Schematic */
const HogwartsExpressBlueprint: React.FC = () => (
  <svg viewBox="0 0 1000 560" fill="none" className="w-full h-auto">
    <defs>
      <mask id="loco-wheel-hubs">
        <rect x="0" y="0" width="1000" height="560" fill="white" />
        <circle cx="315" cy="390" r="56" fill="black" />
        <circle cx="465" cy="390" r="56" fill="black" />
        <circle cx="615" cy="390" r="56" fill="black" />
      </mask>
    </defs>

    {/* Rail datum & castle turret drafting silhouette */}
    <g stroke="currentColor" strokeOpacity="0.34" strokeWidth="1">
      <line x1="80" y1="452" x2="920" y2="452" strokeWidth="1.5" />
      <line
        x1="80"
        y1="462"
        x2="920"
        y2="462"
        strokeDasharray="16 10"
        className="blueprint-dash-flow"
      />
      {/* Faint gothic castle turret reference elevation in upper right */}
      <path
        d="M735 200 L760 90 L785 200 M748 200 L748 275 M772 200 L772 275 M805 215 L825 130 L845 215"
        strokeOpacity="0.45"
        strokeDasharray="4 4"
      />
    </g>

    {/* Locomotive boiler, cab & firebox body (occluded cleanly around wheel arcs) */}
    <g mask="url(#loco-wheel-hubs)" stroke="currentColor" strokeWidth="1.7">
      {/* Main cylindrical boiler & smokebox */}
      <path
        d="M200 220 L655 220 L655 340 L200 340 Z"
        className="blueprint-stroke-trace"
      />
      {/* Smokebox front face & chimney stack */}
      <path d="M200 220 C180 220, 174 250, 174 280 C174 310, 180 340, 200 340" />
      <path d="M235 220 L228 148 L272 148 L265 220" className="blueprint-stroke-trace" />
      <line x1="222" y1="148" x2="278" y2="148" strokeWidth="2.2" />
      {/* Steam dome & brass safety valve */}
      <path d="M375 220 C375 182, 435 182, 435 220" />
      <rect x="495" y="196" width="22" height="24" rx="4" />
      {/* Engineer cab */}
      <path
        d="M655 186 L825 186 L825 358 L655 358 Z"
        className="blueprint-stroke-trace"
      />
      <path d="M642 186 L840 186" strokeWidth="2.2" />
      <rect x="688" y="216" width="48" height="62" rx="4" strokeWidth="1.3" />
      <rect x="756" y="216" width="44" height="62" rx="4" strokeWidth="1.3" />
      {/* Running board & front buffer beam */}
      <path d="M135 340 L845 340 L845 364 L135 364 Z" />
      <path d="M135 364 L112 436 L176 436 L176 364" strokeWidth="1.4" />
      {/* Boiler band rivets */}
      <line x1="295" y1="220" x2="295" y2="340" strokeOpacity="0.55" strokeDasharray="4 4" />
      <line x1="405" y1="220" x2="405" y2="340" strokeOpacity="0.55" strokeDasharray="4 4" />
      <line x1="525" y1="220" x2="525" y2="340" strokeOpacity="0.55" strokeDasharray="4 4" />
    </g>

    {/* Three coupled rotating spoked driving wheels */}
    {[315, 465, 615].map((cx) => (
      <g key={cx} stroke="currentColor" strokeWidth="1.65">
        <circle cx={cx} cy="390" r="56" />
        <circle cx={cx} cy="390" r="46" strokeOpacity="0.6" />
        <g className="blueprint-spin-cw">
          {Array.from({ length: 12 }).map((_, s) => {
            const a = (s * 30 * Math.PI) / 180;
            return (
              <line
                key={s}
                x1={cx + Math.cos(a) * 12}
                y1={390 + Math.sin(a) * 12}
                x2={cx + Math.cos(a) * 46}
                y2={390 + Math.sin(a) * 46}
                strokeWidth="1.15"
              />
            );
          })}
          <circle cx={cx} cy="390" r="12" />
          <circle cx={cx} cy="390" r="4" fill="currentColor" />
        </g>
      </g>
    ))}

    {/* Front bogie wheel & coupling rod */}
    <g stroke="currentColor" strokeWidth="1.5">
      <circle cx="206" cy="416" r="28" />
      <g className="blueprint-spin-cw">
        <line x1="206" y1="392" x2="206" y2="440" strokeWidth="1.1" />
        <line x1="182" y1="416" x2="230" y2="416" strokeWidth="1.1" />
        <circle cx="206" cy="416" r="7" />
      </g>
      <circle cx="764" cy="412" r="32" />
      <g className="blueprint-spin-cw">
        <line x1="764" y1="384" x2="764" y2="440" strokeWidth="1.1" />
        <line x1="736" y1="412" x2="792" y2="412" strokeWidth="1.1" />
        <circle cx="764" cy="412" r="8" />
      </g>
      {/* Horizontal coupling rod connecting driving wheels */}
      <rect x="305" y="396" width="320" height="10" rx="5" strokeWidth="1.4" />
    </g>
  </svg>
);
