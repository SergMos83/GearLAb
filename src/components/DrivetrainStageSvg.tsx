import { useEffect, useMemo, useRef, useState } from "react";
import type { SetupState } from "../types/setup";
import { activeFrontTeeth, wheelMmFor } from "../core/gearTracks";
import { developmentM, gearRatio, speedKmh, totalRangePct } from "../core/drivetrainMath";
import {
  buildChainGeometry,
  cogRadius,
  ringRadius,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  type Pt,
} from "../core/chainGeometry";
import { isCrossChained } from "../core/setupDefaults";
import StageSteppers from "./StageSteppers";
import WheelSelect from "./WheelSelect";

const ANIM_SCALE = 0.22;
const DASH_PERIOD = 9;
const BLUE = "#3B82F6";
const TEAL = "#2DD4BF";
const ORANGE = "#F97316";

function Badge({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g>
      <rect x={x - 16} y={y - 11} width={32} height={15} rx={6} fill="#1e293b" />
      <text x={x} y={y} textAnchor="middle" fontSize="10" fontWeight="700" fill="#E2E8F0">{text}</text>
    </g>
  );
}

function Sprocket({ cx, cy, r, active, color, dash }: {
  cx: number; cy: number; r: number; active: boolean; color: string; dash: string;
}) {
  return (
    <circle cx={cx} cy={cy} r={r} fill={active ? `${color}33` : "#0f1c30"}
      stroke={active ? color : "#334155"} strokeWidth={active ? 2.4 : 1.6} strokeDasharray={dash} />
  );
}

function Pulley({ p, r }: { p: Pt; r: number }) {
  return <circle cx={p.x} cy={p.y} r={r} fill="#0B192C" stroke={ORANGE} strokeWidth="2" strokeDasharray="2 2" />;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-sm font-bold text-white">{value}</div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <i className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

interface DrivetrainStageSvgProps {
  setup: SetupState;
  onChange: (next: SetupState) => void;
}

export default function DrivetrainStageSvg({ setup, onChange }: DrivetrainStageSvgProps) {
  const [playing, setPlaying] = useState(true);
  const chainRef = useRef<SVGPathElement>(null);
  const crankRef = useRef<SVGGElement>(null);
  const isFixie = setup.mode === "fixie";
  const frontTeeth = activeFrontTeeth(setup);
  const rearTeeth = setup.rearTeeth;
  const geom = useMemo(
    () => buildChainGeometry({ frontTeeth, rearTeeth, mode: setup.mode }),
    [frontTeeth, rearTeeth, setup.mode],
  );
  const cogs = useMemo(
    () => (isFixie ? [rearTeeth] : [...setup.cogs].sort((a, b) => b - a)),
    [isFixie, rearTeeth, setup.cogs],
  );
  const rings = useMemo(() => [...setup.frontRings].sort((a, b) => b - a), [setup.frontRings]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let chainOffset = 0;
    let crankDeg = 25;
    const crankRadPerSec = (setup.rpm / 60) * Math.PI * 2 * ANIM_SCALE;
    const chainPxPerSec = crankRadPerSec * geom.frontRadius;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      chainOffset = (chainOffset - chainPxPerSec * dt) % DASH_PERIOD;
      crankDeg = (crankDeg + (crankRadPerSec * dt * 180) / Math.PI) % 360;
      if (chainRef.current) chainRef.current.style.strokeDashoffset = String(chainOffset);
      crankRef.current?.setAttribute(
        "transform",
        `rotate(${crankDeg.toFixed(2)} ${geom.frontCenter.x} ${geom.frontCenter.y})`,
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, setup.rpm, geom]);

  const wheelMm = wheelMmFor(setup);
  const ratio = gearRatio(frontTeeth, rearTeeth);
  const dev = developmentM(frontTeeth, rearTeeth, wheelMm);
  const speed = speedKmh(frontTeeth, rearTeeth, wheelMm, setup.rpm);
  const rearList = isFixie || setup.cogs.length === 0 ? [rearTeeth] : setup.cogs;
  const rangePct = totalRangePct(
    Math.max(...setup.frontRings) / Math.min(...rearList),
    Math.min(...setup.frontRings) / Math.max(...rearList),
  );
  const crankLen = ringRadius(frontTeeth) * 1.05;
  const rearLabelY = geom.rearCenter.y - cogRadius(cogs[0]) - 16;
  const frontLabelY = geom.frontCenter.y - ringRadius(rings[0]) - 16;
  const fx = geom.frontCenter.x;
  const fy = geom.frontCenter.y;
  const rx = geom.rearCenter.x;
  const ry = geom.rearCenter.y;
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
          <LegendDot color={BLUE} label="Система" />
          {!isFixie && <LegendDot color={TEAL} label="Кассета" />}
          <LegendDot color={ORANGE} label="Цепь и лапка" />
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-slate-600 bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-100">
            {frontTeeth}T × {rearTeeth}T
          </span>
          <button type="button" onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Пауза анимации" : "Запуск анимации"}
            className="h-7 w-7 rounded-full border border-slate-600 bg-slate-800 text-xs text-slate-100">
            {playing ? "⏸" : "▶"}
          </button>
        </div>
      </div>

      <svg viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`} className="w-full" role="img"
        aria-label={`Схема трансмиссии ${frontTeeth}T × ${rearTeeth}T`}>
        {cogs.map((t) => (
          <Sprocket key={`cog-${t}`} cx={rx} cy={ry} r={cogRadius(t)} active={t === rearTeeth} color={TEAL} dash="3 2" />
        ))}
        <circle cx={rx} cy={ry} r={5} fill="#0B192C" stroke="#64748B" strokeWidth="1.5" />
        {rings.map((t) => (
          <Sprocket key={`ring-${t}`} cx={fx} cy={fy} r={ringRadius(t)} active={t === frontTeeth} color="#60A5FA" dash="4 2" />
        ))}
        {!isFixie && (
          <g>
            <line x1={rx} y1={ry} x2={geom.upperPulley.x} y2={geom.upperPulley.y} stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            <line x1={geom.upperPulley.x} y1={geom.upperPulley.y} x2={geom.lowerPulley.x} y2={geom.lowerPulley.y} stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <Pulley p={geom.upperPulley} r={geom.upperPulleyRadius} />
            <Pulley p={geom.lowerPulley} r={geom.lowerPulleyRadius} />
          </g>
        )}
        <path d={geom.chainPath} fill="none" stroke={ORANGE} strokeOpacity="0.22" strokeWidth="5" />
        <path ref={chainRef} d={geom.chainPath} fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
        <circle cx={fx} cy={fy} r={5} fill="#0B192C" stroke="#93C5FD" strokeWidth="1.5" />
        <g ref={crankRef} transform={`rotate(25 ${fx} ${fy})`}>
          <line x1={fx} y1={fy} x2={fx} y2={fy - crankLen} stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
          <circle cx={fx} cy={fy - crankLen} r={4} fill="#0B192C" stroke="#E2E8F0" strokeWidth="2" />
        </g>
        <Badge x={rx} y={rearLabelY} text={`${rearTeeth}T`} />
        <Badge x={fx} y={frontLabelY} text={`${frontTeeth}T`} />
      </svg>

      <StageSteppers setup={setup} onChange={onChange} />

      <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-700/70 pt-2 text-center">
        <Metric label="Передаточное" value={ratio.toFixed(2)} />
        <Metric label="Скорость" value={`${speed.toFixed(1)} км/ч`} />
        <Metric label="Шаг / Диапазон" value={`${dev.toFixed(2)} м · ${Math.round(rangePct)}%`} />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-700/70 pt-2">
        {isCrossChained(setup) ? (
          <span className="flex items-center gap-1 rounded-md border border-amber-500/50 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
            <span aria-hidden="true">⚠️</span> Перекос цепи
          </span>
        ) : (
          <span />
        )}
        <WheelSelect value={setup} onChange={onChange} inline />
      </div>
    </section>
  );
}

