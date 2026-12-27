import { AbsoluteFill } from "remotion";
import { HEIGHT, WIDTH } from "../../video";

// A page from an old book, drawn like a woodcut: the witch hunter, the old woman and the white kitten. Original drawing.
const I = "#241a14";
const P = "#e2d3b0";
const lines = (x0: number, x1: number, y0: number, y1: number, gap: number, w: number, slant = 0) =>
  Array.from({ length: Math.floor((y1 - y0) / gap) }, (_, i) => {
    const y = y0 + i * gap;
    return <path key={`${x0}${y}`} d={`M ${x0 + ((i * 37) % 23)} ${y} Q ${(x0 + x1) / 2} ${y + slant + ((i * 13) % 7) - 3} ${x1 - ((i * 53) % 31)} ${y + slant}`} stroke={I} strokeWidth={w} fill="none" strokeLinecap="round" />;
  });

export const Plate1645 = ({ n }: { n: number }) => {
  const z = 1.02 + n * 0.0009;
  return (
    <AbsoluteFill style={{ background: "#1c1613" }}>
      <svg width={WIDTH} height={HEIGHT} viewBox="0 0 1080 1920" style={{ transform: `scale(${z}) rotate(${-1.2 + n * 0.006}deg)` }}>
        <defs>
          <clipPath id="pic"><rect x={130} y={420} width={820} height={900} /></clipPath>
          <radialGradient id="age"><stop offset="0.5" stopColor="#7a5a30" stopOpacity="0" /><stop offset="1" stopColor="#5a3c1c" stopOpacity="0.55" /></radialGradient>
        </defs>
        <path d="M 70 170 L 560 160 L 1012 176 L 1006 900 L 1016 1712 L 540 1722 L 66 1708 L 74 940 Z" fill={P} />
        <text x={540} y={330} textAnchor="middle" fontFamily="'Abril Fatface'" fontSize={120} fill={I} letterSpacing={10}>1645</text>
        <path d="M 330 372 H 480 M 600 372 H 750 M 540 356 L 556 372 L 540 388 L 524 372 Z" stroke={I} strokeWidth={5} fill={I} />
        <g clipPath="url(#pic)">
          {lines(130, 950, 440, 1060, 19, 4.5)}
          {/* window with bars */}
          <path d="M 455 520 Q 540 430 625 520 V 720 H 455 Z" fill={P} stroke={I} strokeWidth={12} />
          <path d="M 512 470 V 720 M 568 470 V 720 M 455 600 H 625" stroke={I} strokeWidth={9} />
          <circle cx={588} cy={545} r={17} fill={I} />
          {/* floor */}
          <rect x={130} y={1060} width={820} height={270} fill={P} />
          {[1060, 1120, 1190, 1270].map((y) => <path key={y} d={`M 130 ${y} H 950`} stroke={I} strokeWidth={7} />)}
          {lines(180, 560, 1075, 1300, 26, 3.5)}
          {/* the witch hunter: tall hat, cape, staff */}
          <path d="M 205 1240 L 232 800 Q 240 722 300 706 L 352 706 Q 418 726 428 800 L 462 1240 Z" fill={I} />
          <path d="M 292 706 L 322 770 L 362 706 Z" fill={P} stroke={I} strokeWidth={6} />
          <path d="M 288 640 Q 282 706 326 716 Q 372 706 368 640 Z" fill={P} stroke={I} strokeWidth={7} />
          <path d="M 336 662 L 356 676 L 338 682 M 300 660 H 318 M 306 700 Q 328 690 350 700 L 330 734 Z" stroke={I} strokeWidth={6} fill={I} />
          <path d="M 236 640 Q 328 604 420 640 Q 328 664 236 640 Z" fill={I} />
          <path d="M 282 634 L 294 492 Q 328 480 362 492 L 374 634 Z" fill={I} /><path d="M 284 610 H 372" stroke={P} strokeWidth={10} />
          <path d="M 410 800 Q 474 850 490 902" stroke={I} strokeWidth={50} fill="none" strokeLinecap="round" /><circle cx={492} cy={912} r={21} fill={P} stroke={I} strokeWidth={7} />
          <path d="M 500 700 L 484 1262" stroke={I} strokeWidth={15} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${262 + i * 32} ${860 + (i % 2) * 30} L ${244 + i * 42} 1215`} stroke={P} strokeWidth={5} strokeLinecap="round" />)}
          {/* the old woman on a stool */}
          <path d="M 640 1250 L 650 1130 M 850 1250 L 838 1130" stroke={I} strokeWidth={18} />
          <path d="M 610 1236 Q 592 1096 676 1052 L 690 930 Q 720 862 778 866 Q 852 876 868 960 L 884 1236 Z" fill={P} stroke={I} strokeWidth={10} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${712 + i * 23} ${930 + Math.abs(i - 3) * 9} Q ${706 + i * 26} 1080 ${640 + i * 38} 1222`} stroke={I} strokeWidth={5} fill="none" />)}
          <path d="M 700 860 Q 684 772 752 756 Q 826 760 820 850 Q 800 900 752 894 Q 712 892 700 860 Z" fill={I} />
          <path d="M 706 836 Q 700 786 746 780 Q 786 790 778 846 Q 760 884 730 878 Q 712 870 706 836 Z" fill={P} />
          <path d="M 716 822 L 736 830 M 750 830 L 768 822 M 724 806 L 738 800 M 750 800 L 766 806 M 740 836 L 732 852 L 744 854 M 728 868 Q 742 860 756 868" stroke={I} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 694 960 Q 654 1020 690 1068" stroke={I} strokeWidth={9} fill="none" />
          {/* the white kitten in her lap */}
          <g transform="translate(676 1010)">
            <path d="M 66 72 Q 118 66 108 14 Q 104 0 94 8" stroke={I} strokeWidth={22} fill="none" strokeLinecap="round" /><path d="M 66 72 Q 118 66 108 14 Q 104 0 94 8" stroke="#f7eed6" strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M -34 86 Q -46 14 6 10 Q 66 12 74 86 Z" fill="#f7eed6" stroke={I} strokeWidth={8} />
            <path d="M -48 -8 L -54 -62 L -22 -42 Q -4 -48 14 -42 L 44 -62 L 40 -8 Q 34 28 -4 28 Q -42 28 -48 -8 Z" fill="#f7eed6" stroke={I} strokeWidth={8} />
            <path d="M -30 -12 Q -22 -22 -14 -12 M 8 -12 Q 16 -22 24 -12 M -8 2 H 2 L -3 8 Z M -30 6 L -62 0 M -30 12 L -60 18 M 24 6 L 56 0 M 24 12 L 54 18" stroke={I} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
          <path d="M 640 1236 H 892" stroke={I} strokeWidth={12} />
        </g>
        <rect x={130} y={420} width={820} height={900} fill="none" stroke={I} strokeWidth={14} /><rect x={108} y={398} width={864} height={944} fill="none" stroke={I} strokeWidth={5} />
        <rect x={60} y={150} width={960} height={1580} fill="url(#age)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 62% at 50% 46%, transparent 45%, rgba(10,6,3,.8) 115%)" }} />
    </AbsoluteFill>
  );
};
