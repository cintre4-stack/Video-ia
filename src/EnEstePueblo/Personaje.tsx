// Personaje original de la serie "En este pueblo" (estilo Muñeco Cabezón).
const INK = "#1d1216";
const HAIR = "#3a2320";

const CURLS: [number, number, number][] = [
  [-178, -150, 52],
  [-140, -212, 62],
  [-72, -254, 68],
  [8, -268, 72],
  [88, -248, 66],
  [150, -204, 60],
  [182, -144, 50],
];

const limb = (d: string, color: string, width: number) => (
  <>
    <path d={d} stroke={INK} strokeWidth={width + 24} />
    <path d={d} stroke={color} strokeWidth={width} />
  </>
);

export const Personaje: React.FC = () => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {limb("M -46 420 Q -58 500 -52 570", "#33406f", 34)}
    {limb("M 46 420 Q 58 500 52 570", "#33406f", 34)}
    <ellipse
      cx={-74}
      cy={592}
      rx={64}
      ry={32}
      fill="#fff"
      stroke={INK}
      strokeWidth={12}
    />
    <ellipse
      cx={74}
      cy={592}
      rx={64}
      ry={32}
      fill="#fff"
      stroke={INK}
      strokeWidth={12}
    />

    {/* brazo que señala y brazo en la cintura */}
    {limb("M 82 262 Q 180 280 236 176", "#ffc933", 36)}
    <circle
      cx={242}
      cy={160}
      r={32}
      fill="#fff"
      stroke={INK}
      strokeWidth={12}
    />
    <path d="M 252 138 L 272 88" stroke={INK} strokeWidth={42} />
    <path d="M 250 144 L 272 88" stroke="#fff" strokeWidth={20} />
    {limb("M -82 262 Q -200 330 -104 392", "#ffc933", 36)}

    <rect
      x={-108}
      y={196}
      width={216}
      height={256}
      rx={92}
      fill="#ffc933"
      stroke={INK}
      strokeWidth={14}
    />
    <path d="M -60 402 H 60" stroke="#dda51b" strokeWidth={10} />
    <path
      d="M 0 276 L 15 310 L 52 313 L 24 337 L 33 373 L 0 353 L -33 373 L -24 337 L -52 313 L -15 310 Z"
      fill="#2f7de1"
      stroke={INK}
      strokeWidth={8}
    />

    {/* pelo: contorno primero, relleno después */}
    {CURLS.map(([x, y, r]) => (
      <circle key={`o${x}`} cx={x} cy={y} r={r + 7} fill={INK} />
    ))}
    {CURLS.map(([x, y, r]) => (
      <circle key={`f${x}`} cx={x} cy={y} r={r - 6} fill={HAIR} />
    ))}
    <circle cx={0} cy={0} r={222} fill="#fff" stroke={INK} strokeWidth={16} />
    {/* flequillo */}
    <path
      d="M -190 -112 Q -160 -70 -122 -112 Q -88 -62 -42 -116 Q 0 -66 46 -116 Q 88 -62 124 -112 Q 160 -70 190 -112 Q 130 -230 0 -230 Q -130 -230 -190 -112 Z"
      fill={HAIR}
      stroke={INK}
      strokeWidth={12}
    />

    {/* audífonos */}
    <path
      d="M -226 -10 C -250 -400 250 -400 226 -10"
      stroke={INK}
      strokeWidth={48}
    />
    <path
      d="M -226 -10 C -250 -400 250 -400 226 -10"
      stroke="#2f7de1"
      strokeWidth={24}
    />
    {[-1, 1].map((s) => (
      <rect
        key={s}
        x={s * 232 - 36}
        y={-64}
        width={72}
        height={138}
        rx={34}
        fill="#2f7de1"
        stroke={INK}
        strokeWidth={14}
      />
    ))}

    {/* cara */}
    <path d="M -122 -46 Q -84 -76 -46 -52" stroke={INK} strokeWidth={15} />
    <path d="M 46 -62 Q 84 -94 124 -62" stroke={INK} strokeWidth={15} />
    {[-80, 80].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={22} rx={27} ry={42} fill={INK} />
        <circle cx={x + 9} cy={6} r={10} fill="#fff" />
      </g>
    ))}
    <path
      d="M -56 92 Q 0 106 56 92 Q 46 166 0 166 Q -46 166 -56 92 Z"
      fill="#7d1f2d"
      stroke={INK}
      strokeWidth={12}
    />
    <path d="M -26 148 Q 0 124 26 148 Q 0 162 -26 148 Z" fill="#ff7b86" />
  </g>
);
