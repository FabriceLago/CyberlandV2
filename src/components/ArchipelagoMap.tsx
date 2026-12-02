import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Star } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export interface ArchipelagoMapNode {
  id: number;
  label: string;
  count: string;
  done: boolean;
  onLaunch: () => void;
  isFinale?: boolean;
}

// Island centres inside the 1000x400 chart; the first cable enters from the edge
const ENTRY = { x: -20, y: 40 };
const POINTS = [
  { x: 110, y: 85 },
  { x: 370, y: 60 },
  { x: 640, y: 95 },
  { x: 880, y: 180 },
  { x: 650, y: 285 },
  { x: 370, y: 270 },
  { x: 110, y: 300 },
];
const TRAVEL_SEC = 1.2;

const cable = (idx: number) => {
  const a = idx === 0 ? ENTRY : POINTS[idx - 1];
  const b = POINTS[idx];
  // Sag the cable a little, like a line lying on the sea floor
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 28 };
  return { a, b, c };
};

const cableStops = (idx: number) => {
  const { a, b, c } = cable(idx);
  const ts = Array.from({ length: 13 }, (_, i) => i / 12);
  const at = (p: 'x' | 'y') =>
    ts.map((t) => (1 - t) ** 2 * a[p] + 2 * t * (1 - t) * c[p] + t ** 2 * b[p]);
  return { cx: at('x'), cy: at('y') };
};

export const ISLAND =
  'M8 34C4 20 18 8 34 9 48 3 70 5 80 15 93 18 96 35 86 44 80 56 60 58 46 55 30 61 12 52 8 34Z';

// Steps already shown as done the last time the map was on screen (this tab only).
// ponytail: not stored, so a reload or a step done on another device skips the animation
let lastSeenDone: boolean[] | null = null;

export const ArchipelagoMap: React.FC<{ nodes: ArchipelagoMapNode[]; currentIdx: number }> = ({
  nodes,
  currentIdx,
}) => {
  const { t, isRtl } = useLanguage();
  const reduced = useReducedMotion();
  const doneFlags = nodes.map((n) => n.done);
  const doneKey = doneFlags.join();

  const [arrivedIdx] = useState(() => {
    const seen = lastSeenDone;
    return seen ? doneFlags.findIndex((done, i) => done && !seen[i]) : -1;
  });
  useEffect(() => {
    lastSeenDone = doneFlags;
  }, [doneKey]);

  const arriving = !reduced && arrivedIdx >= 0;
  const lit = (idx: number) => nodes[idx].done && (idx === 0 || nodes[idx - 1].done);

  return (
    <nav aria-label={t('home.mapLabel')} className="relative md:aspect-[1000/400]">
      <svg
        viewBox="0 0 1000 400"
        className={`hidden md:block absolute inset-0 w-full h-full ${isRtl ? '-scale-x-100' : ''}`}
        aria-hidden="true"
      >
        {POINTS.map((p, i) => (
          <g key={i} fill="none" className="stroke-action">
            <ellipse cx={p.x} cy={p.y} rx="78" ry="54" strokeOpacity="0.12" />
            <ellipse cx={p.x} cy={p.y} rx="104" ry="76" strokeOpacity="0.07" />
          </g>
        ))}
        {nodes.map((node, idx) => {
          const { a, b, c } = cable(idx);
          const d = `M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`;
          return (
            <g key={node.id} fill="none" strokeLinecap="round">
              <path
                d={d}
                className="stroke-sea-muted"
                strokeOpacity="0.5"
                strokeWidth="2"
                strokeDasharray="2 8"
              />
              {lit(idx) && (
                <motion.path
                  d={d}
                  className="stroke-reward"
                  strokeWidth="3"
                  initial={arriving && idx === arrivedIdx ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: TRAVEL_SEC, delay: 0.4, ease: 'linear' }}
                />
              )}
            </g>
          );
        })}
        {arriving && (
          <motion.circle
            r="7"
            className="fill-reward"
            initial={{ opacity: 0, cx: cableStops(arrivedIdx).cx[0], cy: cableStops(arrivedIdx).cy[0] }}
            animate={{ ...cableStops(arrivedIdx), opacity: [0, 1, 1, 0] }}
            transition={{ duration: TRAVEL_SEC, delay: 0.4, ease: 'linear' }}
          />
        )}
        {/* Three passes, under 5 seconds: no endless motion */}
        {!reduced && !nodes[currentIdx].done && (
          <motion.circle
            key={currentIdx}
            r="5"
            className="fill-action"
            initial={{ opacity: 0, cx: cableStops(currentIdx).cx[0], cy: cableStops(currentIdx).cy[0] }}
            animate={{ ...cableStops(currentIdx), opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.5,
              delay: arriving ? TRAVEL_SEC + 1 : 0.6,
              repeat: 2,
              ease: 'linear',
            }}
          />
        )}
      </svg>

      <ol className="space-y-2 md:space-y-0">
        {nodes.map((node, idx) => {
          const isCurrent = idx === currentIdx && !node.done;
          const state = node.done
            ? t('home.stepDone')
            : isCurrent
            ? t('home.stepCurrent')
            : t('home.stepTodo');
          const x = POINTS[idx].x / 10;
          return (
            <li
              key={node.id}
              style={
                {
                  '--x': `${isRtl ? 100 - x : x}%`,
                  '--y': `${POINTS[idx].y / 4}%`,
                } as React.CSSProperties
              }
              className="relative md:absolute md:left-[var(--x)] md:top-[var(--y)] md:-translate-x-1/2 md:-translate-y-[36px]"
            >
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className={`md:hidden absolute start-[41px] -top-4 h-6 border-s-2 ${
                    lit(idx) ? 'border-reward' : 'border-dashed border-sea-muted/50'
                  }`}
                />
              )}
              <button
                type="button"
                onClick={node.onLaunch}
                aria-current={isCurrent ? 'step' : undefined}
                className="group relative w-full md:w-auto flex md:flex-col items-center gap-3 md:gap-1 rounded-xl p-1 md:p-0 text-start md:text-center focus-visible:outline-action"
              >
                <span className="relative block w-[76px] h-[50px] md:w-[112px] md:h-[73px] shrink-0">
                  <svg
                    viewBox="0 0 98 64"
                    className="absolute inset-0 w-full h-full overflow-visible"
                    aria-hidden="true"
                  >
                    {isCurrent && (
                      <ellipse
                        cx="49"
                        cy="32"
                        rx="56"
                        ry="38"
                        className="fill-action/10 stroke-action/50"
                        strokeWidth="1.5"
                      />
                    )}
                    <path
                      d={ISLAND}
                      strokeWidth={isCurrent ? 3 : 2}
                      className={`fill-island transition-colors ${
                        isCurrent ? 'stroke-action' : 'stroke-sea-muted group-hover:stroke-sea-text'
                      }`}
                    />
                    {node.done && (
                      <motion.path
                        d={ISLAND}
                        className="fill-reward"
                        initial={arriving && idx === arrivedIdx ? { opacity: 0 } : false}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: TRAVEL_SEC + 0.3 }}
                      />
                    )}
                  </svg>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 flex items-center justify-center text-lg font-bold tabular-nums ${
                      node.done ? 'text-night' : isCurrent ? 'text-action' : 'text-sea-text'
                    }`}
                  >
                    {node.done ? (
                      <Check className="w-6 h-6 stroke-[3]" />
                    ) : node.isFinale ? (
                      <Star className="w-6 h-6" />
                    ) : (
                      node.id
                    )}
                  </span>
                </span>
                <span className="block min-w-0">
                  <span className="block text-sm font-semibold text-sea-text group-hover:underline md:whitespace-nowrap">
                    {node.label}
                  </span>
                  <span
                    className={`block text-xs tabular-nums md:whitespace-nowrap ${
                      node.done ? 'text-reward' : isCurrent ? 'text-action' : 'text-sea-muted'
                    }`}
                  >
                    {state} · <bdi>{node.count}</bdi>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
