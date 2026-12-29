import { useEffect, useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Pause, Play, Target } from 'lucide-react';
import {
  EXERCISE_VISUALS,
  type ExerciseVisualKey,
} from '../data/exerciseVisuals';

interface ExerciseIllustrationProps {
  exerciseId: string;
  compact?: boolean;
}

type Pt = [number, number];

// Theme-aware strokes via CSS classes so dark/light modes always stay sharp.
const BODY_COLOR = 'currentColor';
const MUSCLE_COLOR = '#f43f5e';
const ARROW_COLOR = '#10b981';
const GUIDE_COLOR = '#f59e0b';
const EQUIP_FILL = 'rgba(113,113,122,0.22)';
const EQUIP_STROKE = 'rgba(113,113,122,0.68)';
const CABLE_STROKE = 'rgba(161,161,170,0.9)';

function Limb({
  from,
  to,
  width,
  opacity = 1,
  color = BODY_COLOR,
}: {
  from: Pt;
  to: Pt;
  width: number;
  opacity?: number;
  color?: string;
}) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

function Joint({ at, r = 3.2, color = '#fafafa' }: { at: Pt; r?: number; color?: string }) {
  return <circle cx={at[0]} cy={at[1]} r={r} fill={color} opacity={0.85} />;
}

function Head({ at, r = 9.5 }: { at: Pt; r?: number }) {
  return <circle cx={at[0]} cy={at[1]} r={r} fill={BODY_COLOR} opacity={0.92} />;
}

function MuscleSeg({
  from,
  to,
  width,
  peak,
}: {
  from: Pt;
  to: Pt;
  width: number;
  peak: boolean;
}) {
  return (
    <g>
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={MUSCLE_COLOR}
        strokeWidth={width + (peak ? 6 : 2)}
        strokeLinecap="round"
        opacity={peak ? 0.34 : 0.16}
      />
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={MUSCLE_COLOR}
        strokeWidth={width}
        strokeLinecap="round"
        opacity={peak ? 0.85 : 0.45}
      />
    </g>
  );
}

function MuscleBlob({
  cx,
  cy,
  rx,
  ry,
  rotate = 0,
  peak,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotate?: number;
  peak: boolean;
}) {
  const transform = rotate ? `rotate(${rotate} ${cx} ${cy})` : undefined;
  return (
    <g transform={transform}>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx + (peak ? 4 : 1.5)}
        ry={ry + (peak ? 4 : 1.5)}
        fill={MUSCLE_COLOR}
        opacity={peak ? 0.32 : 0.14}
      />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={MUSCLE_COLOR}
        opacity={peak ? 0.85 : 0.48}
      />
    </g>
  );
}

function Floor({ y = 148 }: { y?: number }) {
  return (
    <line
      x1={10}
      y1={y}
      x2={180}
      y2={y}
      stroke="rgba(113,113,122,0.45)"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  );
}

function AlignmentGuide({
  from,
  to,
  label,
  labelAt,
}: {
  from: Pt;
  to: Pt;
  label?: string;
  labelAt?: Pt;
}) {
  const lx = labelAt ? labelAt[0] : (from[0] + to[0]) / 2;
  const ly = labelAt ? labelAt[1] : (from[1] + to[1]) / 2 - 6;
  return (
    <g>
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={GUIDE_COLOR}
        strokeWidth={1.5}
        strokeDasharray="4 3"
        opacity={0.95}
      />
      {label && (
        <text
          x={lx}
          y={ly}
          textAnchor="middle"
          fill={GUIDE_COLOR}
          fontSize="8.5"
          fontWeight="700"
        >
          {label}
        </text>
      )}
    </g>
  );
}

function MotionArrow({
  d,
  markerId,
  color = ARROW_COLOR,
}: {
  d: string;
  markerId: string;
  color?: string;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      markerEnd={`url(#${markerId})`}
    />
  );
}

function DumbbellIcon({ at, angle = 0 }: { at: Pt; angle?: number }) {
  return (
    <g transform={`translate(${at[0]}, ${at[1]}) rotate(${angle})`}>
      <rect x={-9} y={-2} width={18} height={4} rx={1.5} fill="#52525b" />
      <rect x={-11} y={-5.5} width={4.5} height={11} rx={1.2} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={0.6} />
      <rect x={6.5} y={-5.5} width={4.5} height={11} rx={1.2} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={0.6} />
    </g>
  );
}

function BarbellPlate({ at, r = 13 }: { at: Pt; r?: number }) {
  return (
    <g>
      <circle cx={at[0]} cy={at[1]} r={r} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={1.2} opacity={0.95} />
      <circle cx={at[0]} cy={at[1]} r={r * 0.35} fill="#e4e4e7" />
    </g>
  );
}

function CableColumn({ x, topY = 18, bottomY = 148, pulleyY }: { x: number; topY?: number; bottomY?: number; pulleyY: number }) {
  return (
    <g>
      <rect
        x={x}
        y={topY}
        width={12}
        height={bottomY - topY}
        rx={2.5}
        fill={EQUIP_FILL}
        stroke={EQUIP_STROKE}
        strokeWidth={1.2}
      />
      <rect x={x - 6} y={bottomY - 4} width={24} height={4} rx={1} fill={EQUIP_STROKE} />
      <circle cx={x} cy={pulleyY} r={4} fill="#52525b" stroke="#a1a1aa" strokeWidth={1} />
    </g>
  );
}

function ExerciseScene({
  visualKey,
  phase,
  markerId,
}: {
  visualKey: ExerciseVisualKey;
  phase: 1 | 2;
  markerId: string;
}) {
  const peak = phase === 2;

  switch (visualKey) {
    case 'hip-thrust': {
      const shoulder: Pt = [52, 92];
      const head: Pt = [36, peak ? 82 : 76];
      const hip: Pt = peak ? [96, 92] : [86, 128];
      const knee: Pt = peak ? [136, 92] : [126, 102];
      const ankle: Pt = [136, 145];
      return (
        <g>
          <Floor />
          {/* Bench */}
          <rect x={16} y={92} width={40} height={10} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={22} y={102} width={6} height={46} fill={EQUIP_STROKE} opacity={0.75} />
          <rect x={44} y={102} width={6} height={46} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Legs & Torso */}
          <Limb from={knee} to={ankle} width={10} />
          <Limb from={hip} to={knee} width={13} />
          <Limb from={shoulder} to={hip} width={15} />
          <MuscleBlob cx={hip[0] - 2} cy={hip[1] + 5} rx={10} ry={7} rotate={peak ? 0 : 25} peak={peak} />
          <Limb from={shoulder} to={[hip[0] - 6, hip[1] - 4]} width={7} opacity={0.75} />
          <Head at={head} r={9} />
          <Joint at={hip} />
          <Joint at={knee} />

          {/* Feet */}
          <Limb from={ankle} to={[ankle[0] + 13, ankle[1]]} width={6} />

          {/* Barbell on hips */}
          <BarbellPlate at={[hip[0] - 2, hip[1] - 8]} r={12} />

          {/* Biomechanical guides & arrow */}
          {!peak ? (
            <MotionArrow d="M 102 124 L 102 100" markerId={markerId} />
          ) : (
            <>
              <AlignmentGuide from={[52, 76]} to={[136, 76]} label="Alineado" labelAt={[94, 70]} />
              <AlignmentGuide from={[148, 92]} to={[148, 145]} label="90°" labelAt={[160, 122]} />
            </>
          )}
        </g>
      );
    }

    case 'rdl': {
      const ankle: Pt = [96, 144];
      const knee: Pt = peak ? [102, 110] : [98, 108];
      const hip: Pt = peak ? [68, 80] : [95, 76];
      const shoulder: Pt = peak ? [120, 62] : [95, 42];
      const head: Pt = peak ? [133, 55] : [95, 26];
      const bar: Pt = peak ? [118, 114] : [108, 78];
      return (
        <g>
          <Floor />
          {/* Legs */}
          <Limb from={ankle} to={knee} width={10} />
          <Limb from={knee} to={hip} width={13} />
          <MuscleSeg from={[hip[0] - 4, hip[1] + 2]} to={[knee[0] - 4, knee[1] - 2]} width={5.5} peak={peak} />
          <MuscleBlob cx={hip[0] - 4} cy={hip[1] + 1} rx={9} ry={7} peak={peak} />

          {/* Torso */}
          <Limb from={hip} to={shoulder} width={15} />
          <Head at={head} />

          {/* Arm holding barbell */}
          <Limb from={shoulder} to={bar} width={8} opacity={0.85} />
          <BarbellPlate at={bar} r={11} />
          <Joint at={hip} />
          <Joint at={knee} />
          <Limb from={ankle} to={[ankle[0] + 13, ankle[1]]} width={6} />

          {!peak ? (
            <MotionArrow d="M 80 76 L 58 78" markerId={markerId} />
          ) : (
            <>
              <AlignmentGuide from={[64, 68]} to={[116, 50]} label="Espalda neutra" labelAt={[82, 46]} />
              <MotionArrow d="M 118 96 L 118 76" markerId={markerId} />
            </>
          )}
        </g>
      );
    }

    case 'prensa-piernas': {
      const shoulder: Pt = [50, 74];
      const hip: Pt = [66, 112];
      const head: Pt = [44, 58];
      const knee: Pt = peak ? [110, 74] : [88, 86];
      const foot: Pt = peak ? [146, 54] : [118, 72];
      return (
        <g>
          <Floor />
          {/* Diagonal rails */}
          <line x1={74} y1={134} x2={170} y2={48} stroke={EQUIP_STROKE} strokeWidth={2.5} strokeDasharray="6 3" opacity={0.5} />
          {/* Seat & backrest */}
          <line x1={32} y1={68} x2={60} y2={122} stroke={EQUIP_STROKE} strokeWidth={8} strokeLinecap="round" />
          <line x1={58} y1={122} x2={88} y2={116} stroke={EQUIP_STROKE} strokeWidth={7} strokeLinecap="round" />

          {/* Body */}
          <Limb from={shoulder} to={hip} width={15} />
          <Head at={head} r={9} />
          <Limb from={hip} to={knee} width={13} />
          <MuscleSeg from={[hip[0] + 2, hip[1] - 5]} to={[knee[0] - 2, knee[1] - 3]} width={5.5} peak={peak} />
          <MuscleBlob cx={hip[0] - 2} cy={hip[1] + 2} rx={8} ry={6} peak={peak} />
          <Limb from={knee} to={foot} width={10} />
          <Joint at={hip} />
          <Joint at={knee} />

          {/* Sled footplate */}
          <g transform={`translate(${foot[0]}, ${foot[1]}) rotate(-42)`}>
            <rect x={2} y={-22} width={8} height={44} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.3} />
            <rect x={10} y={-10} width={14} height={20} rx={2} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={0.8} />
          </g>

          {!peak ? (
            <MotionArrow d="M 102 64 L 130 42" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[106, 86]} to={[120, 86]} label="Sin bloquear" labelAt={[122, 100]} />
          )}
        </g>
      );
    }

    case 'curl-femoral': {
      const head: Pt = [36, 74];
      const shoulder: Pt = [54, 86];
      const hip: Pt = [96, 88];
      const knee: Pt = [132, 90];
      const ankle: Pt = peak ? [116, 52] : [168, 90];
      return (
        <g>
          <Floor />
          {/* Lying bench */}
          <rect x={26} y={92} width={116} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={36} y={101} width={6} height={47} fill={EQUIP_STROKE} opacity={0.75} />
          <rect x={122} y={101} width={6} height={47} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Body prone */}
          <Limb from={shoulder} to={hip} width={14} />
          <Limb from={shoulder} to={[44, 106]} width={6.5} opacity={0.75} />
          <Limb from={hip} to={knee} width={12.5} />
          <MuscleSeg from={[hip[0] + 4, hip[1] - 6]} to={[knee[0] - 4, knee[1] - 6]} width={5.5} peak={peak} />
          <Limb from={knee} to={ankle} width={9.5} />
          <Head at={head} r={9} />
          <Joint at={knee} />

          {/* Ankle roller */}
          <circle
            cx={peak ? ankle[0] + 7 : ankle[0]}
            cy={peak ? ankle[1] - 4 : ankle[1] - 8}
            r={6.5}
            fill="#3f3f46"
            stroke="#a1a1aa"
            strokeWidth={1.1}
          />

          {!peak ? (
            <MotionArrow d="M 164 70 Q 150 48 128 48" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[80, 74]} to={[112, 74]} label="Cadera fija" labelAt={[94, 68]} />
          )}
        </g>
      );
    }

    case 'curl-femoral-d3': {
      const head: Pt = [60, 38];
      const shoulder: Pt = [58, 56];
      const hip: Pt = [66, 90];
      const knee: Pt = [110, 90];
      const ankle: Pt = peak ? [96, 130] : [148, 92];
      return (
        <g>
          <Floor />
          {/* Seated machine frame */}
          <rect x={44} y={48} width={10} height={50} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={54} y={96} width={58} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={76} y={105} width={8} height={43} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Body */}
          <Limb from={shoulder} to={hip} width={15} />
          <Limb from={hip} to={knee} width={13} />
          <MuscleSeg from={[hip[0] + 4, hip[1] + 5]} to={[knee[0] - 4, knee[1] + 5]} width={5.5} peak={peak} />
          <Limb from={knee} to={ankle} width={9.5} />
          <Head at={head} r={9} />
          <Joint at={knee} />

          {/* Thigh pad */}
          <circle cx={102} cy={79} r={5.5} fill="#52525b" stroke="#a1a1aa" strokeWidth={1} />
          {/* Ankle roller */}
          <circle
            cx={peak ? ankle[0] + 7 : ankle[0]}
            cy={peak ? ankle[1] + 2 : ankle[1] + 7}
            r={6}
            fill="#3f3f46"
            stroke="#a1a1aa"
            strokeWidth={1.1}
          />

          {!peak ? (
            <MotionArrow d="M 148 108 Q 138 130 114 134" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[102, 72]} to={[102, 92]} label="Muslo fijo" labelAt={[108, 66]} />
          )}
        </g>
      );
    }

    case 'sentadilla-bulgara': {
      const rearFoot: Pt = [52, 102];
      const rearKnee: Pt = peak ? [76, 134] : [72, 118];
      const hip: Pt = peak ? [94, 102] : [92, 72];
      const shoulder: Pt = peak ? [108, 68] : [104, 40];
      const head: Pt = peak ? [112, 54] : [108, 25];
      const frontKnee: Pt = peak ? [126, 102] : [118, 108];
      const frontAnkle: Pt = [126, 144];
      const db: Pt = peak ? [110, 110] : [104, 82];
      return (
        <g>
          <Floor />
          {/* Rear bench */}
          <rect x={20} y={104} width={36} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={26} y={113} width={6} height={35} fill={EQUIP_STROKE} opacity={0.75} />
          <rect x={44} y={113} width={6} height={35} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Rear leg (dimmer) */}
          <Limb from={rearFoot} to={rearKnee} width={9} opacity={0.6} />
          <Limb from={rearKnee} to={hip} width={11} opacity={0.6} />

          {/* Front leg */}
          <Limb from={frontAnkle} to={frontKnee} width={10} />
          <Limb from={frontKnee} to={hip} width={13} />
          <MuscleSeg from={[hip[0] + 4, hip[1] + 2]} to={[frontKnee[0] - 2, frontKnee[1] - 4]} width={5} peak={peak} />
          <MuscleBlob cx={hip[0] - 4} cy={hip[1] + 3} rx={9} ry={7} peak={peak} />
          <Limb from={frontAnkle} to={[frontAnkle[0] + 13, frontAnkle[1]]} width={6} />

          {/* Torso & head */}
          <Limb from={hip} to={shoulder} width={14.5} />
          <Head at={head} r={9} />
          <Limb from={shoulder} to={db} width={7.5} opacity={0.85} />
          <DumbbellIcon at={db} />
          <Joint at={hip} />
          <Joint at={frontKnee} />

          {!peak ? (
            <MotionArrow d="M 140 72 L 140 98" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[142, 102]} to={[142, 144]} label="90°" labelAt={[154, 125]} />
          )}
        </g>
      );
    }

    case 'extension-cuadriceps': {
      const head: Pt = [58, 38];
      const shoulder: Pt = [56, 56];
      const hip: Pt = [64, 90];
      const knee: Pt = [108, 90];
      const ankle: Pt = peak ? [150, 90] : [108, 132];
      return (
        <g>
          <Floor />
          {/* Seated machine frame */}
          <rect x={42} y={48} width={10} height={50} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={52} y={96} width={58} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={74} y={105} width={8} height={43} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Body */}
          <Limb from={shoulder} to={hip} width={15} />
          <Limb from={hip} to={knee} width={13} />
          <MuscleSeg from={[hip[0] + 5, hip[1] - 6]} to={[knee[0] - 4, knee[1] - 6]} width={6} peak={peak} />
          <Limb from={knee} to={ankle} width={9.5} />
          <Head at={head} r={9} />
          <Joint at={knee} />

          {/* Ankle roller */}
          <circle
            cx={peak ? ankle[0] : ankle[0] + 7}
            cy={peak ? ankle[1] + 6 : ankle[1]}
            r={6}
            fill="#3f3f46"
            stroke="#a1a1aa"
            strokeWidth={1.1}
          />

          {!peak ? (
            <MotionArrow d="M 122 128 Q 146 122 152 102" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[66, 76]} to={[148, 76]} label="Pausa arriba" labelAt={[114, 70]} />
          )}
        </g>
      );
    }

    case 'patada-gluteo': {
      const standAnkle: Pt = [102, 144];
      const standKnee: Pt = [102, 110];
      const hip: Pt = [94, 76];
      const shoulder: Pt = [122, 54];
      const head: Pt = [132, 42];
      const kickKnee: Pt = peak ? [66, 92] : [96, 112];
      const kickAnkle: Pt = peak ? [36, 102] : [90, 142];
      const pulley: Pt = [152, 134];
      return (
        <g>
          <Floor />
          <CableColumn x={152} pulleyY={134} />
          {/* Cable to ankle */}
          <line x1={pulley[0]} y1={pulley[1]} x2={kickAnkle[0]} y2={kickAnkle[1]} stroke={CABLE_STROKE} strokeWidth={1.4} />

          {/* Standing leg */}
          <Limb from={standAnkle} to={standKnee} width={9.5} opacity={0.65} />
          <Limb from={standKnee} to={hip} width={11.5} opacity={0.65} />
          <Limb from={standAnkle} to={[standAnkle[0] + 12, standAnkle[1]]} width={5.5} opacity={0.65} />

          {/* Working leg */}
          <Limb from={hip} to={kickKnee} width={12} />
          <Limb from={kickKnee} to={kickAnkle} width={9} />
          <circle cx={kickAnkle[0]} cy={kickAnkle[1]} r={4.5} fill="#52525b" stroke="#a1a1aa" strokeWidth={0.9} />
          <MuscleBlob cx={hip[0] - 4} cy={hip[1] + 2} rx={10} ry={7.5} rotate={-15} peak={peak} />

          {/* Torso & arms holding column */}
          <Limb from={hip} to={shoulder} width={14} />
          <Limb from={shoulder} to={[150, 70]} width={7} opacity={0.85} />
          <Head at={head} r={9} />
          <Joint at={hip} />

          {!peak ? (
            <MotionArrow d="M 78 134 Q 58 124 44 108" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[88, 66]} to={[116, 44]} label="Sin arquear" labelAt={[92, 42]} />
          )}
        </g>
      );
    }

    case 'jalon-pecho': {
      const barY = peak ? 66 : 26;
      const elbowL: Pt = peak ? [62, 82] : [64, 48];
      const elbowR: Pt = peak ? [128, 82] : [126, 48];
      const handL: Pt = [52, barY];
      const handR: Pt = [138, barY];
      return (
        <g>
          {/* Overhead pulley */}
          <circle cx={95} cy={12} r={4} fill="#52525b" stroke="#a1a1aa" strokeWidth={1} />
          <line x1={95} y1={14} x2={95} y2={barY} stroke={CABLE_STROKE} strokeWidth={1.6} />

          {/* Seat & thigh rollers */}
          <rect x={68} y={114} width={54} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={91} y={123} width={8} height={25} fill={EQUIP_STROKE} opacity={0.75} />
          <circle cx={72} cy={104} r={5.5} fill="#52525b" stroke="#a1a1aa" strokeWidth={0.9} />
          <circle cx={118} cy={104} r={5.5} fill="#52525b" stroke="#a1a1aa" strokeWidth={0.9} />
          <Floor />

          {/* Front-view body */}
          <Limb from={[80, 112]} to={[76, 144]} width={9} opacity={0.65} />
          <Limb from={[110, 112]} to={[114, 144]} width={9} opacity={0.65} />
          <rect x={76} y={62} width={38} height={48} rx={12} fill={BODY_COLOR} opacity={0.92} />
          {/* Lat highlights */}
          <MuscleBlob cx={79} cy={82} rx={6} ry={15} rotate={-10} peak={peak} />
          <MuscleBlob cx={111} cy={82} rx={6} ry={15} rotate={10} peak={peak} />

          {/* Arms */}
          <Limb from={[76, 66]} to={elbowL} width={8.5} />
          <Limb from={elbowL} to={handL} width={7} />
          <Limb from={[114, 66]} to={elbowR} width={8.5} />
          <Limb from={elbowR} to={handR} width={7} />

          {/* Bar */}
          <line x1={42} y1={barY} x2={148} y2={barY} stroke="#52525b" strokeWidth={4} strokeLinecap="round" />
          <Head at={[95, 44]} r={10} />

          {!peak ? (
            <>
              <MotionArrow d="M 42 36 L 42 64" markerId={markerId} />
              <MotionArrow d="M 148 36 L 148 64" markerId={markerId} />
            </>
          ) : (
            <AlignmentGuide from={[52, 86]} to={[138, 86]} label="Codos abajo" labelAt={[95, 136]} />
          )}
        </g>
      );
    }

    case 'press-inclinado': {
      const shoulder: Pt = [60, 74];
      const hip: Pt = [90, 102];
      const knee: Pt = [122, 106];
      const ankle: Pt = [128, 144];
      const head: Pt = [46, 58];
      const elbow: Pt = peak ? [70, 50] : [68, 92];
      const hand: Pt = peak ? [72, 26] : [80, 68];
      return (
        <g>
          <Floor />
          {/* 30° Incline bench */}
          <line x1={44} y1={70} x2={96} y2={112} stroke={EQUIP_STROKE} strokeWidth={8} strokeLinecap="round" />
          <line x1={96} y1={112} x2={122} y2={114} stroke={EQUIP_STROKE} strokeWidth={7} strokeLinecap="round" />
          <rect x={54} y={84} width={6} height={64} fill={EQUIP_STROKE} opacity={0.65} />
          <rect x={100} y={114} width={6} height={34} fill={EQUIP_STROKE} opacity={0.65} />

          {/* Legs & Torso */}
          <Limb from={ankle} to={knee} width={9.5} />
          <Limb from={knee} to={hip} width={12} />
          <Limb from={shoulder} to={hip} width={15} />
          <MuscleBlob cx={shoulder[0] + 10} cy={shoulder[1] + 2} rx={10} ry={6.5} rotate={32} peak={peak} />
          <Head at={head} r={9} />

          {/* Arm & Dumbbell */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <Limb from={elbow} to={hand} width={7} />
          <DumbbellIcon at={hand} />
          <Joint at={elbow} />

          {!peak ? (
            <>
              <MotionArrow d="M 94 64 L 94 34" markerId={markerId} />
              <AlignmentGuide from={[32, 112]} to={[96, 112]} label="30°" labelAt={[42, 106]} />
            </>
          ) : (
            <AlignmentGuide from={[72, 26]} to={[72, 72]} label="Vertical" labelAt={[96, 48]} />
          )}
        </g>
      );
    }

    case 'elevaciones-laterales': {
      const elbowL: Pt = peak ? [56, 56] : [75, 78];
      const elbowR: Pt = peak ? [134, 56] : [115, 78];
      const handL: Pt = peak ? [34, 52] : [72, 100];
      const handR: Pt = peak ? [156, 52] : [118, 100];
      return (
        <g>
          <Floor />
          {/* Legs */}
          <Limb from={[84, 96]} to={[82, 144]} width={10} />
          <Limb from={[106, 96]} to={[108, 144]} width={10} />
          {/* Torso */}
          <rect x={77} y={52} width={36} height={46} rx={11} fill={BODY_COLOR} opacity={0.92} />
          {/* Lateral deltoids */}
          <MuscleBlob cx={75} cy={56} rx={7} ry={6.5} peak={peak} />
          <MuscleBlob cx={115} cy={56} rx={7} ry={6.5} peak={peak} />
          <Head at={[95, 34]} r={10} />

          {/* Arms */}
          <Limb from={[76, 56]} to={elbowL} width={8.5} />
          <Limb from={elbowL} to={handL} width={7} />
          <Limb from={[114, 56]} to={elbowR} width={8.5} />
          <Limb from={elbowR} to={handR} width={7} />

          <DumbbellIcon at={handL} angle={peak ? 90 : 0} />
          <DumbbellIcon at={handR} angle={peak ? 90 : 0} />

          {!peak ? (
            <>
              <MotionArrow d="M 62 96 Q 46 82 40 60" markerId={markerId} />
              <MotionArrow d="M 128 96 Q 144 82 150 60" markerId={markerId} />
            </>
          ) : (
            <AlignmentGuide from={[30, 42]} to={[160, 42]} label="Altura hombros" labelAt={[95, 16]} />
          )}
        </g>
      );
    }

    case 'remo-sentado': {
      const shoulder: Pt = peak ? [60, 62] : [74, 64];
      const hip: Pt = [64, 98];
      const head: Pt = peak ? [60, 44] : [76, 46];
      const knee: Pt = [104, 96];
      const foot: Pt = [136, 112];
      const elbow: Pt = peak ? [42, 78] : [100, 74];
      const hand: Pt = peak ? [76, 80] : [126, 80];
      const pulley: Pt = [152, 82];
      return (
        <g>
          <Floor />
          <CableColumn x={152} pulleyY={82} />
          {/* Footplate & seat */}
          <line x1={134} y1={94} x2={148} y2={126} stroke={EQUIP_STROKE} strokeWidth={5} strokeLinecap="round" />
          <rect x={42} y={104} width={66} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={58} y={113} width={7} height={35} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Cable */}
          <line x1={pulley[0]} y1={pulley[1]} x2={hand[0]} y2={hand[1]} stroke={CABLE_STROKE} strokeWidth={1.6} />

          {/* Body */}
          <Limb from={foot} to={knee} width={9.5} />
          <Limb from={knee} to={hip} width={12.5} />
          <Limb from={hip} to={shoulder} width={15} />
          <MuscleBlob cx={shoulder[0] - 4} cy={shoulder[1] + 10} rx={7} ry={13} peak={peak} />
          <Head at={head} r={9} />

          {/* Arm pulling */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <Limb from={elbow} to={hand} width={7} />
          <circle cx={hand[0]} cy={hand[1]} r={4} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={0.9} />
          <Joint at={elbow} />

          {!peak ? (
            <MotionArrow d="M 116 62 L 88 62" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[52, 46]} to={[52, 98]} label="Pecho firme" labelAt={[36, 36]} />
          )}
        </g>
      );
    }

    case 'press-pecho-d4': {
      const shoulder: Pt = [58, 62];
      const hip: Pt = [62, 98];
      const knee: Pt = [102, 98];
      const ankle: Pt = [108, 144];
      const head: Pt = [60, 42];
      const elbow: Pt = peak ? [90, 64] : [42, 74];
      const hand: Pt = peak ? [124, 60] : [76, 68];
      return (
        <g>
          <Floor />
          {/* Machine frame */}
          <rect x={42} y={48} width={10} height={54} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={52} y={102} width={50} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={68} y={111} width={7} height={37} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Body */}
          <Limb from={ankle} to={knee} width={9.5} />
          <Limb from={knee} to={hip} width={12.5} />
          <Limb from={hip} to={shoulder} width={15} />
          <MuscleBlob cx={shoulder[0] + 9} cy={shoulder[1] + 4} rx={9} ry={7} peak={peak} />
          <Head at={head} r={9} />

          {/* Press arm handle */}
          <line x1={hand[0]} y1={hand[1] - 10} x2={hand[0]} y2={hand[1] + 10} stroke="#52525b" strokeWidth={4} strokeLinecap="round" />
          <Limb from={shoulder} to={elbow} width={8.5} />
          <Limb from={elbow} to={hand} width={7} />
          <Joint at={elbow} />

          {!peak ? (
            <MotionArrow d="M 86 50 L 118 50" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[124, 42]} to={[124, 80]} label="Sin bloquear" labelAt={[142, 46]} />
          )}
        </g>
      );
    }

    case 'press-militar': {
      const elbowL: Pt = peak ? [74, 38] : [64, 70];
      const elbowR: Pt = peak ? [116, 38] : [126, 70];
      const handL: Pt = peak ? [76, 16] : [62, 46];
      const handR: Pt = peak ? [114, 16] : [128, 46];
      return (
        <g>
          <Floor />
          {/* Legs */}
          <Limb from={[84, 96]} to={[82, 144]} width={10} />
          <Limb from={[106, 96]} to={[108, 144]} width={10} />
          {/* Torso */}
          <rect x={77} y={56} width={36} height={42} rx={11} fill={BODY_COLOR} opacity={0.92} />
          <MuscleBlob cx={75} cy={58} rx={7.5} ry={6.5} peak={peak} />
          <MuscleBlob cx={115} cy={58} rx={7.5} ry={6.5} peak={peak} />
          <Head at={[95, 38]} r={9.5} />

          {/* Arms */}
          <Limb from={[76, 58]} to={elbowL} width={8.5} />
          <Limb from={elbowL} to={handL} width={7} />
          <Limb from={[114, 58]} to={elbowR} width={8.5} />
          <Limb from={elbowR} to={handR} width={7} />

          <DumbbellIcon at={handL} />
          <DumbbellIcon at={handR} />

          {!peak ? (
            <>
              <MotionArrow d="M 48 48 L 48 22" markerId={markerId} />
              <MotionArrow d="M 142 48 L 142 22" markerId={markerId} />
            </>
          ) : (
            <AlignmentGuide from={[95, 62]} to={[95, 96]} label="Core firme" labelAt={[95, 118]} />
          )}
        </g>
      );
    }

    case 'extension-triceps': {
      const shoulder: Pt = [90, 54];
      const elbow: Pt = [94, 84];
      const hand: Pt = peak ? [100, 114] : [126, 58];
      const pulley: Pt = [152, 22];
      return (
        <g>
          <Floor />
          <CableColumn x={152} pulleyY={22} />
          {/* Cable */}
          <line x1={pulley[0]} y1={pulley[1]} x2={hand[0]} y2={hand[1]} stroke={CABLE_STROKE} strokeWidth={1.6} />

          {/* Standing body facing right */}
          <Limb from={[84, 92]} to={[76, 144]} width={10} opacity={0.8} />
          <Limb from={[86, 92]} to={[96, 144]} width={10} />
          <Limb from={[84, 90]} to={shoulder} width={14.5} />
          <Head at={[96, 36]} r={9.5} />

          {/* Pinned upper arm + triceps highlight */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <MuscleSeg from={[shoulder[0] - 5, shoulder[1] + 5]} to={[elbow[0] - 5, elbow[1] - 4]} width={5} peak={peak} />
          <Limb from={elbow} to={hand} width={7} />
          <Joint at={elbow} r={3.8} color={GUIDE_COLOR} />
          <circle cx={hand[0]} cy={hand[1]} r={4} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={0.9} />

          {!peak ? (
            <MotionArrow d="M 134 72 Q 132 100 112 114" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[66, 84]} to={[86, 84]} label="Codo fijo" labelAt={[54, 82]} />
          )}
        </g>
      );
    }

    case 'curl-biceps': {
      const shoulder: Pt = [84, 54];
      const elbow: Pt = [86, 84];
      const hand: Pt = peak ? [102, 56] : [112, 108];
      const pulley: Pt = [152, 134];
      return (
        <g>
          <Floor />
          <CableColumn x={152} pulleyY={134} />
          {/* Cable */}
          <line x1={pulley[0]} y1={pulley[1]} x2={hand[0]} y2={hand[1]} stroke={CABLE_STROKE} strokeWidth={1.6} />

          {/* Standing body facing right */}
          <Limb from={[80, 92]} to={[76, 144]} width={10} opacity={0.8} />
          <Limb from={[84, 92]} to={[92, 144]} width={10} />
          <Limb from={[82, 90]} to={shoulder} width={14.5} />
          <Head at={[84, 36]} r={9.5} />

          {/* Pinned upper arm + biceps highlight */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <MuscleSeg from={[shoulder[0] + 5, shoulder[1] + 5]} to={[elbow[0] + 5, elbow[1] - 4]} width={5} peak={peak} />
          <Limb from={elbow} to={hand} width={7} />
          <Joint at={elbow} r={3.8} color={GUIDE_COLOR} />
          <circle cx={hand[0]} cy={hand[1]} r={4} fill="#3f3f46" stroke="#a1a1aa" strokeWidth={0.9} />

          {!peak ? (
            <MotionArrow d="M 122 96 Q 124 72 110 56" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[56, 84]} to={[78, 84]} label="Codo fijo" labelAt={[48, 80]} />
          )}
        </g>
      );
    }

    case 'alt-prensa-piernas': {
      const ankle: Pt = [88, 139];
      const knee: Pt = peak ? [94, 102] : [118, 114];
      const hip: Pt = peak ? [88, 72] : [74, 114];
      const shoulder: Pt = peak ? [94, 40] : [98, 76];
      const head: Pt = peak ? [96, 24] : [104, 60];
      const db: Pt = peak ? [110, 48] : [114, 84];
      return (
        <g>
          <Floor />
          {/* Elevated heel plate */}
          <rect x={76} y={141} width={22} height={7} rx={1.5} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />

          {/* Legs */}
          <Limb from={ankle} to={knee} width={10} />
          <Limb from={knee} to={hip} width={13} />
          <MuscleSeg from={[hip[0] + 4, hip[1] + 2]} to={[knee[0] - 2, knee[1] - 3]} width={5.5} peak={peak} />
          <MuscleBlob cx={hip[0] - 4} cy={hip[1] + 3} rx={8.5} ry={6.5} peak={peak} />
          <Limb from={ankle} to={[ankle[0] + 14, 145]} width={6} />

          {/* Torso & Goblet Dumbbell */}
          <Limb from={hip} to={shoulder} width={15} />
          <Head at={head} r={9} />
          <Limb from={shoulder} to={db} width={7.5} opacity={0.85} />
          <DumbbellIcon at={db} angle={90} />
          <Joint at={hip} />
          <Joint at={knee} />

          {!peak ? (
            <MotionArrow d="M 134 102 L 134 72" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[64, 148]} to={[108, 148]} label="Talón alto" labelAt={[48, 140]} />
          )}
        </g>
      );
    }

    case 'alt-curl-femoral': {
      const head: Pt = [36, 74];
      const shoulder: Pt = [54, 86];
      const hip: Pt = [96, 88];
      const knee: Pt = [132, 90];
      const ankle: Pt = peak ? [116, 52] : [166, 90];
      return (
        <g>
          <Floor />
          {/* Flat bench */}
          <rect x={26} y={92} width={116} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={36} y={101} width={6} height={47} fill={EQUIP_STROKE} opacity={0.75} />
          <rect x={122} y={101} width={6} height={47} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Body prone */}
          <Limb from={shoulder} to={hip} width={14} />
          <Limb from={shoulder} to={[44, 106]} width={6.5} opacity={0.75} />
          <Limb from={hip} to={knee} width={12.5} />
          <MuscleSeg from={[hip[0] + 4, hip[1] - 6]} to={[knee[0] - 4, knee[1] - 6]} width={5.5} peak={peak} />
          <Limb from={knee} to={ankle} width={9.5} />
          <Head at={head} r={9} />
          <Joint at={knee} />

          {/* Dumbbell held between feet */}
          <DumbbellIcon at={ankle} angle={peak ? 20 : 90} />

          {!peak ? (
            <MotionArrow d="M 162 70 Q 148 48 128 48" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[80, 74]} to={[112, 74]} label="Cadera fija" labelAt={[94, 68]} />
          )}
        </g>
      );
    }

    case 'alt-jalon-pecho': {
      const barY = 26;
      const headY = peak ? 22 : 56;
      const torsoTopY = peak ? 38 : 70;
      const elbowL: Pt = peak ? [62, 60] : [68, 44];
      const elbowR: Pt = peak ? [128, 60] : [122, 44];
      const handL: Pt = [58, barY];
      const handR: Pt = [132, barY];
      const kneeY = peak ? 98 : 124;
      return (
        <g>
          <Floor />
          {/* Pull-up bar */}
          <rect x={36} y={24} width={118} height={5} rx={2} fill={EQUIP_STROKE} />
          <rect x={36} y={24} width={5} height={124} fill={EQUIP_STROKE} opacity={0.45} />
          <rect x={149} y={24} width={5} height={124} fill={EQUIP_STROKE} opacity={0.45} />

          {/* Assisted resistance band loop */}
          <path
            d={`M 95 29 Q 84 ${kneeY - 12} 95 ${kneeY} Q 106 ${kneeY - 12} 95 29`}
            fill="none"
            stroke={GUIDE_COLOR}
            strokeWidth={2.2}
            strokeDasharray="4 2"
            opacity={0.9}
          />

          {/* Torso & legs */}
          <Limb from={[84, torsoTopY + 42]} to={[82, kneeY]} width={9} opacity={0.75} />
          <Limb from={[106, torsoTopY + 42]} to={[108, kneeY]} width={9} opacity={0.75} />
          <rect x={76} y={torsoTopY} width={38} height={44} rx={12} fill={BODY_COLOR} opacity={0.92} />
          <MuscleBlob cx={79} cy={torsoTopY + 18} rx={6} ry={13} rotate={-10} peak={peak} />
          <MuscleBlob cx={111} cy={torsoTopY + 18} rx={6} ry={13} rotate={10} peak={peak} />

          {/* Arms */}
          <Limb from={[76, torsoTopY + 4]} to={elbowL} width={8} />
          <Limb from={elbowL} to={handL} width={6.8} />
          <Limb from={[114, torsoTopY + 4]} to={elbowR} width={8} />
          <Limb from={elbowR} to={handR} width={6.8} />
          <Head at={[95, headY]} r={9.5} />

          {!peak ? (
            <MotionArrow d="M 164 82 L 164 46" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[52, 66]} to={[138, 66]} label="Banda elástica" labelAt={[95, 138]} />
          )}
        </g>
      );
    }

    case 'alt-curl-biceps': {
      const shoulder: Pt = [90, 54];
      const elbow: Pt = [92, 84];
      const hand: Pt = peak ? [108, 54] : [98, 114];
      return (
        <g>
          <Floor />
          {/* Standing body facing right */}
          <Limb from={[86, 92]} to={[82, 144]} width={10} opacity={0.8} />
          <Limb from={[90, 92]} to={[98, 144]} width={10} />
          <Limb from={[88, 90]} to={shoulder} width={14.5} />
          <Head at={[90, 36]} r={9.5} />

          {/* Pinned upper arm + biceps highlight */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <MuscleSeg from={[shoulder[0] + 5, shoulder[1] + 5]} to={[elbow[0] + 5, elbow[1] - 4]} width={5} peak={peak} />
          <Limb from={elbow} to={hand} width={7} />
          <Joint at={elbow} r={3.8} color={GUIDE_COLOR} />
          <DumbbellIcon at={hand} angle={peak ? 15 : 0} />

          {!peak ? (
            <MotionArrow d="M 122 102 Q 130 78 118 56" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[62, 84]} to={[84, 84]} label="Codo fijo" labelAt={[54, 80]} />
          )}
        </g>
      );
    }

    case 'alt-extension-cuadriceps': {
      const rearFoot: Pt = [60, 144];
      const rearKnee: Pt = peak ? [74, 132] : [74, 108];
      const frontFoot: Pt = [124, 144];
      const frontKnee: Pt = peak ? [130, 104] : [116, 108];
      const hip: Pt = peak ? [94, 102] : [94, 72];
      const shoulder: Pt = peak ? [96, 68] : [96, 40];
      const head: Pt = peak ? [98, 52] : [98, 25];
      const db: Pt = peak ? [98, 110] : [96, 82];
      return (
        <g>
          <Floor />
          {/* Rear leg (dimmer) */}
          <Limb from={rearFoot} to={rearKnee} width={9} opacity={0.55} />
          <Limb from={rearKnee} to={hip} width={11} opacity={0.55} />

          {/* Front leg */}
          <Limb from={frontFoot} to={frontKnee} width={10} />
          <Limb from={frontKnee} to={hip} width={13} />
          <MuscleSeg from={[hip[0] + 4, hip[1] + 2]} to={[frontKnee[0] - 2, frontKnee[1] - 4]} width={5.5} peak={peak} />
          <Limb from={frontFoot} to={[frontFoot[0] + 13, frontFoot[1]]} width={6} />

          {/* Upright torso & dumbbell */}
          <Limb from={hip} to={shoulder} width={14.5} />
          <Head at={head} r={9} />
          <Limb from={shoulder} to={db} width={7.5} opacity={0.85} />
          <DumbbellIcon at={db} />
          <Joint at={hip} />
          <Joint at={frontKnee} />

          {!peak ? (
            <MotionArrow d="M 142 74 L 142 102" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[76, 54]} to={[76, 102]} label="Torso erguido" labelAt={[52, 68]} />
          )}
        </g>
      );
    }

    case 'alt-curl-femoral-d3': {
      const head: Pt = [32, 134];
      const shoulder: Pt = [52, 141];
      const hip: Pt = peak ? [94, 104] : [96, 118];
      const knee: Pt = peak ? [122, 92] : [132, 124];
      const heel: Pt = peak ? [132, 138] : [164, 138];
      return (
        <g>
          <Floor />
          {/* Sliders / pads under heels */}
          <rect x={heel[0] - 10} y={140} width={20} height={6} rx={2} fill={GUIDE_COLOR} opacity={0.85} />

          {/* Body supine bridge */}
          <Limb from={shoulder} to={hip} width={14} />
          <Limb from={hip} to={knee} width={12.5} />
          <MuscleSeg from={[hip[0] + 4, hip[1] + 4]} to={[knee[0] - 2, knee[1] + 5]} width={5.5} peak={peak} />
          <Limb from={knee} to={heel} width={9.5} />
          <Head at={head} r={9} />
          <Joint at={hip} />
          <Joint at={knee} />

          {!peak ? (
            <MotionArrow d="M 164 128 L 136 128" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[52, 104]} to={[116, 104]} label="Cadera alta" labelAt={[78, 92]} />
          )}
        </g>
      );
    }

    case 'alt-patada-gluteo': {
      const shoulder: Pt = [122, 102];
      const hand: Pt = [124, 144];
      const head: Pt = [138, 90];
      const hip: Pt = [80, 102];
      const supportKnee: Pt = [82, 144];
      const kickKnee: Pt = peak ? [50, 92] : [74, 136];
      const kickAnkle: Pt = peak ? [26, 76] : [54, 138];
      return (
        <g>
          <Floor />
          {/* Supporting arm & leg */}
          <Limb from={shoulder} to={hand} width={7.5} opacity={0.8} />
          <Limb from={hip} to={supportKnee} width={11} opacity={0.6} />
          <Limb from={supportKnee} to={[64, 144]} width={8} opacity={0.6} />

          {/* Working leg */}
          <Limb from={hip} to={kickKnee} width={12} />
          <Limb from={kickKnee} to={kickAnkle} width={9} />
          <MuscleBlob cx={hip[0] - 4} cy={hip[1] + 2} rx={10} ry={7.5} rotate={-15} peak={peak} />

          {/* Neutral torso */}
          <Limb from={hip} to={shoulder} width={14.5} />
          <Head at={head} r={9} />
          <Joint at={hip} />

          {/* Optional band indicator */}
          <line x1={hip[0] - 2} y1={hip[1] + 8} x2={kickKnee[0]} y2={kickKnee[1] + 4} stroke={GUIDE_COLOR} strokeWidth={2} strokeDasharray="3 2" opacity={0.8} />

          {!peak ? (
            <MotionArrow d="M 52 124 Q 36 108 32 86" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[78, 88]} to={[124, 88]} label="Espalda neutra" labelAt={[102, 80]} />
          )}
        </g>
      );
    }

    case 'alt-remo-sentado': {
      const hip: Pt = [78, 72];
      const shoulder: Pt = [118, 66];
      const head: Pt = [132, 58];
      const elbow: Pt = peak ? [88, 56] : [118, 92];
      const hand: Pt = peak ? [94, 78] : [118, 118];
      return (
        <g>
          <Floor />
          {/* Flat bench */}
          <rect x={64} y={104} width={76} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={72} y={113} width={6} height={35} fill={EQUIP_STROKE} opacity={0.75} />
          <rect x={124} y={113} width={6} height={35} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Support limbs on bench & floor */}
          <Limb from={[76, 76]} to={[68, 144]} width={10} opacity={0.75} />
          <Limb from={[84, 76]} to={[104, 102]} width={10} opacity={0.6} />
          <Limb from={[120, 68]} to={[130, 102]} width={7} opacity={0.7} />

          {/* Neutral torso & back glow */}
          <Limb from={hip} to={shoulder} width={15} />
          <MuscleBlob cx={shoulder[0] - 14} cy={shoulder[1] + 4} rx={12} ry={6.5} rotate={-8} peak={peak} />
          <Head at={head} r={9} />

          {/* Pulling arm + dumbbell */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <Limb from={elbow} to={hand} width={7} />
          <DumbbellIcon at={hand} angle={peak ? -10 : 0} />
          <Joint at={elbow} />

          {!peak ? (
            <MotionArrow d="M 100 112 L 90 82" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[72, 54]} to={[120, 48]} label="Espalda recta" labelAt={[92, 40]} />
          )}
        </g>
      );
    }

    case 'alt-press-pecho-d4': {
      const head: Pt = [38, 82];
      const shoulder: Pt = [56, 90];
      const hip: Pt = [98, 92];
      const knee: Pt = [126, 96];
      const ankle: Pt = [132, 144];
      const elbow: Pt = peak ? [58, 60] : [58, 106];
      const hand: Pt = peak ? [58, 34] : [60, 74];
      return (
        <g>
          <Floor />
          {/* Flat bench */}
          <rect x={28} y={96} width={90} height={9} rx={2} fill={EQUIP_FILL} stroke={EQUIP_STROKE} strokeWidth={1.2} />
          <rect x={38} y={105} width={6} height={43} fill={EQUIP_STROKE} opacity={0.75} />
          <rect x={102} y={105} width={6} height={43} fill={EQUIP_STROKE} opacity={0.75} />

          {/* Body supine */}
          <Limb from={ankle} to={knee} width={9.5} />
          <Limb from={knee} to={hip} width={12} />
          <Limb from={shoulder} to={hip} width={15} />
          <MuscleBlob cx={shoulder[0] + 10} cy={shoulder[1] - 4} rx={10} ry={6.5} peak={peak} />
          <Head at={head} r={9} />

          {/* Arm & Dumbbell */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <Limb from={elbow} to={hand} width={7} />
          <DumbbellIcon at={hand} />
          <Joint at={elbow} />

          {!peak ? (
            <MotionArrow d="M 78 72 L 78 40" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[58, 34]} to={[58, 86]} label="Codos 45°" labelAt={[86, 56]} />
          )}
        </g>
      );
    }

    case 'alt-extension-triceps': {
      const shoulder: Pt = [92, 66];
      const elbow: Pt = [94, 40];
      const hand: Pt = peak ? [94, 16] : [70, 56];
      return (
        <g>
          <Floor />
          {/* Standing body facing right */}
          <Limb from={[90, 102]} to={[84, 144]} width={10} opacity={0.8} />
          <Limb from={[94, 102]} to={[102, 144]} width={10} />
          <Limb from={[92, 100]} to={shoulder} width={14.5} />
          <Head at={[96, 50]} r={9} />

          {/* Overhead upper arm + triceps highlight */}
          <Limb from={shoulder} to={elbow} width={8.5} />
          <MuscleSeg from={[shoulder[0] - 5, shoulder[1] - 4]} to={[elbow[0] - 5, elbow[1] + 5]} width={5} peak={peak} />
          <Limb from={elbow} to={hand} width={7} />
          <Joint at={elbow} r={3.8} color={GUIDE_COLOR} />
          <DumbbellIcon at={hand} angle={peak ? 90 : 35} />

          {!peak ? (
            <MotionArrow d="M 66 42 Q 72 20 86 16" markerId={markerId} />
          ) : (
            <AlignmentGuide from={[104, 40]} to={[128, 40]} label="Codos cerrados" labelAt={[134, 34]} />
          )}
        </g>
      );
    }
  }
}

function PhaseFrame({
  visualKey,
  phase,
  label,
  active,
  compact,
}: {
  visualKey: ExerciseVisualKey;
  phase: 1 | 2;
  label: string;
  active?: boolean;
  compact?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const markerId = `arrow-${uid}-${phase}`;

  return (
    <div
      className={`rounded-xl border transition-colors overflow-hidden bg-zinc-50 dark:bg-zinc-950/80 ${
        active
          ? 'border-rose-400/70 ring-1 ring-rose-400/40'
          : 'border-zinc-200/80 dark:border-zinc-800'
      }`}
    >
      <div className="px-2.5 py-1.5 flex items-center gap-1.5 border-b border-zinc-200/60 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/60">
        <span
          className={`h-4 w-4 rounded-full text-[9px] font-extrabold inline-flex items-center justify-center shrink-0 ${
            phase === 2
              ? 'bg-rose-500 text-white'
              : 'bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900'
          }`}
        >
          {phase}
        </span>
        <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 truncate">
          {label}
        </span>
      </div>
      <div className={`w-full flex items-center justify-center ${compact ? 'p-1.5' : 'p-2'}`}>
        <svg
          viewBox="0 0 190 164"
          className={`w-full h-auto text-zinc-800 dark:text-zinc-200 ${
            compact ? 'max-h-[140px]' : 'max-h-[190px]'
          }`}
          role="img"
          aria-label={label}
        >
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={ARROW_COLOR} />
            </marker>
          </defs>
          <ExerciseScene visualKey={visualKey} phase={phase} markerId={markerId} />
        </svg>
      </div>
    </div>
  );
}

export function ExerciseIllustration({
  exerciseId,
  compact = false,
}: ExerciseIllustrationProps) {
  const meta = EXERCISE_VISUALS[exerciseId];
  const [viewMode, setViewMode] = useState<'dual' | 'animated'>('dual');
  const [animPhase, setAnimPhase] = useState<1 | 2>(1);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (viewMode !== 'animated' || !playing) return;
    const id = window.setInterval(() => {
      setAnimPhase((prev) => (prev === 1 ? 2 : 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [viewMode, playing]);

  if (!meta) return null;

  return (
    <div
      className={`rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 sm:p-4 space-y-3'
      } animate-slide-up`}
    >
      {/* Header: target muscle + Dual / Animated mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 shrink-0">
            <Target className="h-3 w-3" />
          </span>
          <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-100 truncate">
            {meta.primaryMuscle}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-zinc-400">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
            activo
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 ml-1" />
            dirección
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('dual')}
            className={`h-6 px-2 rounded-md text-[10px] font-semibold transition ${
              viewMode === 'dual'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            2 fases
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('animated');
              setPlaying(true);
            }}
            className={`h-6 px-2 rounded-md text-[10px] font-semibold transition ${
              viewMode === 'animated'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            Animado
          </button>
        </div>
      </div>

      {/* Graphic stage */}
      {viewMode === 'dual' ? (
        <div className="grid grid-cols-2 gap-2">
          <PhaseFrame
            visualKey={meta.visualKey}
            phase={1}
            label={meta.phase1Label}
            compact={compact}
          />
          <PhaseFrame
            visualKey={meta.visualKey}
            phase={2}
            label={meta.phase2Label}
            compact={compact}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <div className="max-w-[280px] mx-auto">
            <PhaseFrame
              visualKey={meta.visualKey}
              phase={animPhase}
              label={animPhase === 1 ? meta.phase1Label : meta.phase2Label}
              active
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="h-7 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] font-semibold inline-flex items-center gap-1 transition"
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
              {playing ? 'Pausar' : 'Reproducir'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setAnimPhase((p) => (p === 1 ? 2 : 1));
              }}
              className="h-7 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              Cambiar fase
            </button>
          </div>
        </div>
      )}

      {/* Biomechanical checklist */}
      <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 p-2.5 space-y-1.5 text-[11px] leading-snug">
        <div className="flex items-start gap-1.5 text-zinc-700 dark:text-zinc-300">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
          <p>
            <strong>Clave:</strong> {meta.keyCue}
          </p>
        </div>
        <div className="flex items-start gap-1.5 text-zinc-600 dark:text-zinc-400">
          <Target className="h-3.5 w-3.5 text-sky-500 shrink-0 mt-0.5" />
          <p>
            <strong>Inicio:</strong> {meta.setupCue}
          </p>
        </div>
        <div className="flex items-start gap-1.5 text-amber-800 dark:text-amber-300">
          <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
          <p>
            <strong>Evita:</strong> {meta.avoidCue}
          </p>
        </div>
      </div>
    </div>
  );
}
