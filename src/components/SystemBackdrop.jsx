export default function SystemBackdrop() {
  return (
    <div className="system-backdrop" aria-hidden="true">
      {/* Stepped chamfered acid-lime architectural polygons */}
      <div className="system-poly system-poly--top-right" />
      <div className="system-poly system-poly--mid-left" />
      <div className="system-poly system-poly--bottom-right" />

      {/* Technical 1px orthogonal & 45-degree circuit routing traces */}
      <svg
        className="system-circuits"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M0 140 H220 L270 190 H540 L580 150 H920"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.16"
        />
        <path
          d="M1440 240 H1160 L1110 290 H940 L900 330 V580 L840 640 H620"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.14"
        />
        <path
          d="M80 900 V680 L140 620 H340 L390 570 V420"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.12"
        />
        {/* Registration crosshairs */}
        <g stroke="var(--acid-text)" strokeWidth="1" opacity="0.5">
          <path d="M44 100 H60 M52 92 V108" />
          <path d="M1380 160 H1396 M1388 152 V168" />
          <path d="M1320 790 H1336 M1328 782 V798" />
        </g>
        {/* Cascading outlined hexagon cluster */}
        <g stroke="currentColor" strokeWidth="1.1" opacity="0.2">
          <polygon points="1290,640 1316,655 1316,685 1290,700 1264,685 1264,655" />
          <polygon points="1312,672 1338,687 1338,717 1312,732 1286,717 1286,687" />
          <polygon points="1334,704 1360,719 1360,749 1334,764 1308,749 1308,719" />
          <polygon points="1356,736 1382,751 1382,781 1356,796 1330,781 1330,751" />
        </g>
      </svg>

      {/* Subtle chromatic prism streak edge */}
      <div className="chromatic-slice" />
    </div>
  );
}
