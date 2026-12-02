import React, { useId, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Award,
  Box,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Crosshair,
  Database,
  FileSearch,
  FolderTree,
  GitBranch,
  Globe,
  HardDrive,
  KeyRound,
  Layers,
  Leaf,
  Lock,
  Mail,
  MonitorCheck,
  Network,
  Radar,
  Router,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Terminal,
  ThumbsUp,
  Users,
  Wifi,
  Zap,
} from 'lucide-react';
import { EASE_SWISS } from './MotionPrimitives';

export type FlowIconName =
  | 'activity'
  | 'award'
  | 'box'
  | 'check'
  | 'cloud'
  | 'code'
  | 'cpu'
  | 'crosshair'
  | 'database'
  | 'filesearch'
  | 'foldertree'
  | 'gitbranch'
  | 'globe'
  | 'harddrive'
  | 'key'
  | 'layers'
  | 'leaf'
  | 'lock'
  | 'mail'
  | 'monitor'
  | 'network'
  | 'radar'
  | 'router'
  | 'server'
  | 'shield'
  | 'shieldalert'
  | 'shieldcheck'
  | 'store'
  | 'terminal'
  | 'thumbsup'
  | 'users'
  | 'wifi'
  | 'zap';

const ICON_MAP: Record<FlowIconName, React.ComponentType<{ className?: string }>> = {
  activity: Activity,
  award: Award,
  box: Box,
  check: CheckCircle2,
  cloud: Cloud,
  code: Code2,
  cpu: Cpu,
  crosshair: Crosshair,
  database: Database,
  filesearch: FileSearch,
  foldertree: FolderTree,
  gitbranch: GitBranch,
  globe: Globe,
  harddrive: HardDrive,
  key: KeyRound,
  layers: Layers,
  leaf: Leaf,
  lock: Lock,
  mail: Mail,
  monitor: MonitorCheck,
  network: Network,
  radar: Radar,
  router: Router,
  server: Server,
  shield: Shield,
  shieldalert: ShieldAlert,
  shieldcheck: ShieldCheck,
  store: ShoppingBag,
  terminal: Terminal,
  thumbsup: ThumbsUp,
  users: Users,
  wifi: Wifi,
  zap: Zap,
};

export interface FlowStageInfo {
  title: string;
  caption: string;
  conceptNote: string;
}

export interface ConceptualFlowDiagram {
  id: string;
  accent?: 'blue' | 'emerald' | 'indigo' | 'cyan';
  /** Top-left trigger pill (Stage 0) */
  triggerLabel: string;
  /** Intermediate event bubble between Trigger and Node A (Stage 0) */
  eventLines: [string, string?];
  /** Primary Node A (Bottom-left circular icon + blue pill) (Stage 0) */
  nodeA: {
    icon: FlowIconName;
    lines: [string, string?];
    detail: string;
  };
  /** Core Node B (Center circular icon + blue pill) (Stage 1) */
  nodeB: {
    icon: FlowIconName;
    lines: [string, string?];
    detail: string;
  };
  /** Upper horizontal arrow A -> B (Stage 1) */
  forwardLabel: [string, string?];
  /** Lower horizontal return arrow B -> A (Stage 2) */
  returnLabel: [string, string?];
  /** Top curved arc charcoal pill Trigger -> B (Stage 3) */
  topArcLabel: string;
  topArcDetail: string;
  /** Final Outcome Node C (Right circular icon + pill) (Stage 4) */
  nodeC: {
    icon: FlowIconName;
    lines: [string, string?];
    detail: string;
  };
  /** Optional short label on arrow B -> C (Stage 4) */
  outcomeArrowLabel?: string;
  /** Bottom curved arc charcoal pill C -> B (Stage 4) */
  bottomArcLabel: string;
  bottomArcDetail: string;
  /** 5 stage narration & captions (Stages 0..4) */
  stages: [FlowStageInfo, FlowStageInfo, FlowStageInfo, FlowStageInfo, FlowStageInfo];
}

interface ConceptualFlowAnimationProps {
  diagram: ConceptualFlowDiagram;
  /** 0..4 progressive reveal stage */
  activeStage: number;
  /** Optional cycle key to replay draw transitions smoothly on loop */
  cycleKey?: number;
  /** Compact mode (for DemoVideoPlayer 16:9 stage) */
  compact?: boolean;
  /** Force dark-surface palette (e.g. inside DemoVideoPlayer dark theater) */
  forceDark?: boolean;
  /** Optional callback when user clicks a stage-linked node */
  onSelectStage?: (stageIndex: number) => void;
}

const ACCENT_PALETTE = {
  blue: {
    pillFill: '#4B7ED8',
    pillDarkFill: '#2563EB',
    outcomeFill: '#4B7ED8',
    outcomeDarkFill: '#0EA5E9',
    iconClass: 'text-[#3B6EC8] dark:text-sky-400',
    outcomeIconClass: 'text-[#1E40AF] dark:text-cyan-300',
    dotFill: '#3B82F6',
  },
  emerald: {
    pillFill: '#4B7ED8',
    pillDarkFill: '#2563EB',
    outcomeFill: '#059669',
    outcomeDarkFill: '#10B981',
    iconClass: 'text-[#3B6EC8] dark:text-sky-400',
    outcomeIconClass: 'text-emerald-700 dark:text-emerald-300',
    dotFill: '#10B981',
  },
  indigo: {
    pillFill: '#4F6EDB',
    pillDarkFill: '#4F46E5',
    outcomeFill: '#4F6EDB',
    outcomeDarkFill: '#6366F1',
    iconClass: 'text-indigo-700 dark:text-indigo-300',
    outcomeIconClass: 'text-indigo-800 dark:text-indigo-200',
    dotFill: '#6366F1',
  },
  cyan: {
    pillFill: '#3B78C4',
    pillDarkFill: '#0284C7',
    outcomeFill: '#0E7490',
    outcomeDarkFill: '#06B6D4',
    iconClass: 'text-sky-700 dark:text-cyan-300',
    outcomeIconClass: 'text-cyan-800 dark:text-cyan-200',
    dotFill: '#06B6D4',
  },
} as const;

export const ConceptualFlowAnimation: React.FC<ConceptualFlowAnimationProps> = ({
  diagram,
  activeStage,
  cycleKey = 0,
  compact = false,
  forceDark = false,
  onSelectStage,
}) => {
  const uid = useId().replace(/:/g, '');
  const [hoveredDetail, setHoveredDetail] = useState<string | null>(null);
  const palette = ACCENT_PALETTE[diagram.accent ?? 'blue'];

  const IconA = ICON_MAP[diagram.nodeA.icon];
  const IconB = ICON_MAP[diagram.nodeB.icon];
  const IconC = ICON_MAP[diagram.nodeC.icon];

  const showS0 = activeStage >= 0;
  const showS1 = activeStage >= 1;
  const showS2 = activeStage >= 2;
  const showS3 = activeStage >= 3;
  const showS4 = activeStage >= 4;

  // Path coordinates carefully calibrated for clean whitespace & zero overlap
  const pathTriggerToEvent = 'M 134 74 L 134 106';
  const pathEventToA = 'M 134 164 L 134 196';
  const pathAtoB = 'M 184 222 L 368 222';
  const pathBtoA = 'M 368 270 L 184 270';
  const pathTopArcLeft = 'M 224 54 C 278 54, 304 72, 312 108';
  const pathTopArcRight = 'M 398 128 C 424 136, 424 160, 424 196';
  const pathBtoC = 'M 476 246 L 632 246';
  const pathBottomArcRight = 'M 684 318 C 684 362, 650 368, 616 368';
  const pathBottomArcLeft = 'M 494 368 C 452 368, 424 358, 424 318';

  const canvasClass = forceDark
    ? 'bg-[#0B1221] border-slate-800/90'
    : 'bg-[#F3F5F8] dark:bg-[#0B1221] border-slate-200/90 dark:border-slate-800';

  const connectorColorClass = forceDark
    ? 'stroke-slate-400'
    : 'stroke-[#8B93A1] dark:stroke-slate-400';

  const maskBgClass = forceDark
    ? 'fill-[#0B1221]'
    : 'fill-[#F3F5F8] dark:fill-[#0B1221]';

  const subtleTextClass = forceDark
    ? 'fill-slate-200'
    : 'fill-[#3D4451] dark:fill-slate-200';

  const eventBubbleClass = forceDark
    ? 'fill-slate-800/95 stroke-slate-700'
    : 'fill-[#E2E5EB] dark:fill-slate-800/95 stroke-transparent dark:stroke-slate-700';

  const haloOuterClass = forceDark
    ? 'fill-slate-800/45'
    : 'fill-[#E4E8EF]/85 dark:fill-slate-800/45';

  const haloInnerClass = forceDark
    ? 'fill-slate-900 stroke-slate-700/80'
    : 'fill-white dark:fill-slate-900 stroke-[#DDE2EA] dark:stroke-slate-700/80';

  const charcoalPillClass = forceDark
    ? 'fill-[#334155] stroke-slate-600/70'
    : 'fill-[#565E6D] dark:fill-[#334155] stroke-transparent dark:stroke-slate-600/70';

  const primaryPillClass = forceDark
    ? 'fill-[#2563EB]'
    : 'fill-[#4B7ED8] dark:fill-[#2563EB]';

  const outcomePillClass =
    diagram.accent === 'emerald'
      ? forceDark
        ? 'fill-emerald-600'
        : 'fill-[#059669] dark:fill-emerald-600'
      : primaryPillClass;

  const renderLines = (
    lines: [string, string?],
    x: number,
    y: number,
    className: string,
    lineGap = 14
  ) => {
    if (!lines[1]) {
      return (
        <text
          x={x}
          y={y + 4}
          textAnchor="middle"
          className={className}
        >
          {lines[0]}
        </text>
      );
    }
    return (
      <text x={x} y={y - 2} textAnchor="middle" className={className}>
        <tspan x={x} dy="0">
          {lines[0]}
        </tspan>
        <tspan x={x} dy={lineGap}>
          {lines[1]}
        </tspan>
      </text>
    );
  };

  return (
    <div
      key={`${diagram.id}-${cycleKey}`}
      className={`relative w-full rounded-2xl border overflow-hidden select-none ${canvasClass}`}
    >
      <svg
        viewBox="0 0 820 404"
        role="img"
        aria-label={`Schéma animé : ${diagram.triggerLabel} vers ${diagram.nodeC.lines[0]}`}
        className={`w-full h-auto block ${compact ? 'max-h-[300px]' : 'max-h-[430px]'}`}
      >
        <defs>
          {/* Crisp open-chevron arrowhead matching the reference video */}
          <marker
            id={`arrow-${uid}`}
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path
              d="M 1.5 1.8 L 7.8 5 L 1.5 8.2"
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>

          <filter id={`soft-shadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.08" />
          </filter>
        </defs>

        {/* ===================== STAGE 0: TRIGGER -> EVENT -> NODE A ===================== */}
        {showS0 && (
          <g>
            {/* Trigger Blue Pill (Top-Left) */}
            <motion.g
              initial={{ opacity: 0, y: -8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.42, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(0)}
              onMouseEnter={() => setHoveredDetail(diagram.stages[0].conceptNote)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <rect
                x="44"
                y="34"
                width="180"
                height="40"
                rx="20"
                className={primaryPillClass}
              />
              <text
                x="134"
                y="58"
                textAnchor="middle"
                className="fill-white text-[12.5px] font-semibold tracking-tight"
              >
                {diagram.triggerLabel}
              </text>
            </motion.g>

            {/* Vertical Dotted Arrow 1 */}
            <motion.path
              d={pathTriggerToEvent}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.16, ease: EASE_SWISS }}
            />

            {/* Intermediate Event Bubble (Mid-Left) */}
            <motion.g
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.28, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(0)}
              onMouseEnter={() => setHoveredDetail(diagram.stages[0].caption)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <rect
                x="50"
                y="110"
                width="168"
                height="52"
                rx="26"
                strokeWidth="1"
                className={eventBubbleClass}
              />
              {renderLines(
                diagram.eventLines,
                134,
                136,
                `${subtleTextClass} text-[11.5px] font-medium`
              )}
            </motion.g>

            {/* Vertical Dotted Arrow 2 */}
            <motion.path
              d={pathEventToA}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.42, ease: EASE_SWISS }}
            />

            {/* Primary Node A (Bottom-Left Icon + Halo + Blue Capsule) */}
            <motion.g
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.52, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(0)}
              onMouseEnter={() => setHoveredDetail(diagram.nodeA.detail)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <circle cx="134" cy="246" r="44" className={haloOuterClass} />
              <circle
                cx="134"
                cy="246"
                r="31"
                strokeWidth="1.2"
                filter={`url(#soft-shadow-${uid})`}
                className={haloInnerClass}
              />
              <foreignObject x="116" y="228" width="36" height="36">
                <div className="w-full h-full flex items-center justify-center">
                  <IconA className={`w-6 h-6 ${palette.iconClass}`} />
                </div>
              </foreignObject>
              <rect
                x="46"
                y="277"
                width="176"
                height="42"
                rx="21"
                className={primaryPillClass}
              />
              {renderLines(
                diagram.nodeA.lines,
                134,
                298,
                'fill-white text-[11.5px] font-semibold'
              )}
            </motion.g>
          </g>
        )}

        {/* ===================== STAGE 1: NODE B + FORWARD ARROW (A -> B) ===================== */}
        {showS1 && (
          <g>
            {/* Center Node B (Icon + Halo + Blue Capsule) */}
            <motion.g
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(1)}
              onMouseEnter={() => setHoveredDetail(diagram.nodeB.detail)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <circle cx="424" cy="246" r="44" className={haloOuterClass} />
              <circle
                cx="424"
                cy="246"
                r="31"
                strokeWidth="1.2"
                filter={`url(#soft-shadow-${uid})`}
                className={haloInnerClass}
              />
              <foreignObject x="406" y="228" width="36" height="36">
                <div className="w-full h-full flex items-center justify-center">
                  <IconB className={`w-6 h-6 ${palette.iconClass}`} />
                </div>
              </foreignObject>
              <rect
                x="336"
                y="277"
                width="176"
                height="42"
                rx="21"
                className={primaryPillClass}
              />
              {renderLines(
                diagram.nodeB.lines,
                424,
                298,
                'fill-white text-[11.5px] font-semibold'
              )}
            </motion.g>

            {/* Forward Dotted Arrow A -> B */}
            <motion.path
              d={pathAtoB}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_SWISS }}
            />

            {/* Traveling pulse dot when Stage 1 is active */}
            {activeStage === 1 && (
              <motion.circle
                r="3.6"
                fill={palette.dotFill}
                initial={{ cx: 188, cy: 222, opacity: 0 }}
                animate={{ cx: [188, 364], cy: 222, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            {/* Inline Forward Arrow Label (clean canvas mask behind text) */}
            <motion.g
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.32, ease: EASE_SWISS }}
            >
              <rect x="206" y="203" width="142" height="34" rx="6" className={maskBgClass} />
              {renderLines(
                diagram.forwardLabel,
                277,
                220,
                `${subtleTextClass} text-[11px] font-medium`
              )}
            </motion.g>
          </g>
        )}

        {/* ===================== STAGE 2: RETURN ARROW (B -> A) ===================== */}
        {showS2 && (
          <g>
            <motion.path
              d={pathBtoA}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: EASE_SWISS }}
            />

            {activeStage === 2 && (
              <motion.circle
                r="3.6"
                fill={palette.dotFill}
                initial={{ cx: 364, cy: 270, opacity: 0 }}
                animate={{ cx: [364, 188], cy: 270, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            <motion.g
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.25, ease: EASE_SWISS }}
            >
              <rect x="206" y="253" width="142" height="34" rx="6" className={maskBgClass} />
              {renderLines(
                diagram.returnLabel,
                277,
                270,
                `${subtleTextClass} text-[11px] font-medium`
              )}
            </motion.g>
          </g>
        )}

        {/* ===================== STAGE 3: TOP CURVED ARC + CHARCOAL PILL ===================== */}
        {showS3 && (
          <g>
            <motion.path
              d={pathTopArcLeft}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE_SWISS }}
            />

            <motion.g
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.22, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(3)}
              onMouseEnter={() => setHoveredDetail(diagram.topArcDetail)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <rect
                x="230"
                y="110"
                width="172"
                height="36"
                rx="18"
                strokeWidth="1"
                className={charcoalPillClass}
              />
              <text
                x="316"
                y="132"
                textAnchor="middle"
                className="fill-white text-[11.5px] font-semibold"
              >
                {diagram.topArcLabel}
              </text>
            </motion.g>

            <motion.path
              d={pathTopArcRight}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.36, ease: EASE_SWISS }}
            />
          </g>
        )}

        {/* ===================== STAGE 4: OUTCOME NODE C + BOTTOM FEEDBACK ARC ===================== */}
        {showS4 && (
          <g>
            {/* Horizontal Dotted Arrow B -> C */}
            <motion.path
              d={pathBtoC}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: EASE_SWISS }}
            />

            {activeStage === 4 && (
              <motion.circle
                r="3.6"
                fill={palette.dotFill}
                initial={{ cx: 480, cy: 246, opacity: 0 }}
                animate={{ cx: [480, 628], cy: 246, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            {diagram.outcomeArrowLabel && (
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.2 }}
              >
                <rect x="498" y="232" width="112" height="24" rx="5" className={maskBgClass} />
                <text
                  x="554"
                  y="248"
                  textAnchor="middle"
                  className={`${subtleTextClass} text-[10.5px] font-medium`}
                >
                  {diagram.outcomeArrowLabel}
                </text>
              </motion.g>
            )}

            {/* Outcome Node C (Right Circular Icon + Halo + Capsule) */}
            <motion.g
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.18, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(4)}
              onMouseEnter={() => setHoveredDetail(diagram.nodeC.detail)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <circle cx="684" cy="246" r="44" className={haloOuterClass} />
              <circle
                cx="684"
                cy="246"
                r="31"
                strokeWidth="1.2"
                filter={`url(#soft-shadow-${uid})`}
                className={haloInnerClass}
              />
              <foreignObject x="666" y="228" width="36" height="36">
                <div className="w-full h-full flex items-center justify-center">
                  <IconC className={`w-6 h-6 ${palette.outcomeIconClass}`} />
                </div>
              </foreignObject>
              <rect
                x="604"
                y="277"
                width="160"
                height="42"
                rx="21"
                className={outcomePillClass}
              />
              {renderLines(
                diagram.nodeC.lines,
                684,
                298,
                'fill-white text-[11.5px] font-semibold'
              )}
            </motion.g>

            {/* Bottom Curved Feedback Arc C -> Charcoal Pill -> B */}
            <motion.path
              d={pathBottomArcRight}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.34, ease: EASE_SWISS }}
            />

            <motion.g
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.38, delay: 0.44, ease: EASE_SWISS }}
              className="cursor-pointer"
              onClick={() => onSelectStage?.(4)}
              onMouseEnter={() => setHoveredDetail(diagram.bottomArcDetail)}
              onMouseLeave={() => setHoveredDetail(null)}
            >
              <rect
                x="472"
                y="350"
                width="168"
                height="36"
                rx="18"
                strokeWidth="1"
                className={charcoalPillClass}
              />
              <text
                x="556"
                y="372"
                textAnchor="middle"
                className="fill-white text-[11.5px] font-semibold"
              >
                {diagram.bottomArcLabel}
              </text>
            </motion.g>

            <motion.path
              d={pathBottomArcLeft}
              fill="none"
              className={connectorColorClass}
              strokeWidth="1.7"
              strokeDasharray="2.2 4.2"
              strokeLinecap="round"
              markerEnd={`url(#arrow-${uid})`}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.54, ease: EASE_SWISS }}
            />
          </g>
        )}
      </svg>

      {/* Quiet contextual hover annotation bar (only visible when hovering a node) */}
      {!compact && hoveredDetail && (
        <div className="px-4 py-2 border-t border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
          <span className="font-medium">{hoveredDetail}</span>
          <span className="font-mono text-[11px] text-slate-400 shrink-0">Survolez un nœud</span>
        </div>
      )}
    </div>
  );
};
