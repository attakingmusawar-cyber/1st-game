'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import type { CellValue, PlayerSymbol } from '@/lib/gameLogic';

interface GameBoard3DProps {
  board: CellValue[];
  winningLine: number[] | null;
  winner: PlayerSymbol | null;
  isDraw: boolean;
  disabled: boolean;
  currentTurn: PlayerSymbol;
  onCellClick: (index: number) => void;
}

const LINE_COORDS: Record<
  string,
  { x1: number; y1: number; x2: number; y2: number }
> = {
  '0,1,2': { x1: 10, y1: 16.67, x2: 90, y2: 16.67 },
  '3,4,5': { x1: 10, y1: 50, x2: 90, y2: 50 },
  '6,7,8': { x1: 10, y1: 83.33, x2: 90, y2: 83.33 },
  '0,3,6': { x1: 16.67, y1: 10, x2: 16.67, y2: 90 },
  '1,4,7': { x1: 50, y1: 10, x2: 50, y2: 90 },
  '2,5,8': { x1: 83.33, y1: 10, x2: 83.33, y2: 90 },
  '0,4,8': { x1: 12, y1: 12, x2: 88, y2: 88 },
  '2,4,6': { x1: 88, y1: 12, x2: 12, y2: 88 },
};

function MarkX({ isWinning }: { isWinning: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-12 h-12 sm:w-14 sm:h-14 overflow-visible ${
        isWinning ? 'drop-shadow-[0_0_16px_rgba(56,189,248,0.8)]' : ''
      }`}
      aria-hidden="true"
    >
      <motion.path
        d="M 24 24 L 76 76"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="11"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
      />
      <motion.path
        d="M 76 24 L 24 76"
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="11"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.16, delay: 0.08, ease: 'easeOut' }}
      />
    </svg>
  );
}

function MarkO({ isWinning }: { isWinning: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-12 h-12 sm:w-14 sm:h-14 overflow-visible ${
        isWinning ? 'drop-shadow-[0_0_16px_rgba(245,158,11,0.8)]' : ''
      }`}
      aria-hidden="true"
    >
      <motion.circle
        cx="50"
        cy="50"
        r="28"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="11"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
      />
    </svg>
  );
}

export default function GameBoard3D({
  board,
  winningLine,
  winner,
  isDraw,
  disabled,
  currentTurn,
  onCellClick,
}: GameBoard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawRotateX = useMotionValue(4);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 200, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 200, damping: 24 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 11);
    rawRotateX.set(4 - py * 11);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(4);
    rawRotateY.set(0);
  };

  const lineCoords = winningLine ? LINE_COORDS[winningLine.join(',')] : null;
  const lineColor = winner === 'X' ? '#38BDF8' : '#F59E0B';

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="board-perspective w-full max-w-[360px] sm:max-w-[410px] mx-auto py-2"
    >
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
              }
        }
        animate={
          winner
            ? { scale: 1.02 }
            : isDraw
            ? { scale: 0.99 }
            : { scale: 1 }
        }
        transition={{ duration: 0.25 }}
        className="relative p-3.5 sm:p-4 rounded-3xl bg-gradient-to-b from-[#172138] to-[#0F1728] border border-white/15 shadow-[0_26px_60px_-14px_rgba(0,0,0,0.85),0_10px_0_0_#0A101D]"
      >
        {/* Subtle top rim reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />

        <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3.5">
          {board.map((cell, index) => {
            const isWinningCell = winningLine?.includes(index) ?? false;
            const isDimmed = Boolean(winner && !isWinningCell);
            const canClick = !disabled && cell === null && !winner && !isDraw;

            const row = Math.floor(index / 3) + 1;
            const col = (index % 3) + 1;

            return (
              <motion.button
                key={index}
                type="button"
                data-cell-index={index}
                data-row={row}
                data-col={col}
                disabled={!canClick}
                onClick={() => canClick && onCellClick(index)}
                aria-label={`Row ${row} Column ${col}, ${
                  cell ? `marked ${cell}` : 'empty'
                }`}
                whileHover={
                  canClick && !prefersReducedMotion
                    ? { scale: 1.02 }
                    : undefined
                }
                whileTap={
                  canClick && !prefersReducedMotion
                    ? { scale: 0.96 }
                    : undefined
                }
                animate={
                  isWinningCell && !prefersReducedMotion
                    ? {
                        scale: [1, 1.06, 1.03],
                        transition: { duration: 0.45, ease: 'easeOut' },
                      }
                    : { scale: 1 }
                }
                className={`group relative aspect-square rounded-2xl flex items-center justify-center transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                  isWinningCell
                    ? winner === 'X'
                      ? 'bg-[#162B45] border-2 border-sky-400 shadow-[0_0_26px_-4px_rgba(56,189,248,0.65),0_5px_0_0_#0E223A]'
                      : 'bg-[#2B2416] border-2 border-amber-400 shadow-[0_0_26px_-4px_rgba(245,158,11,0.65),0_5px_0_0_#241C0C]'
                    : cell !== null
                    ? 'bg-[#141E33] border border-white/10 shadow-[0_5px_0_0_#0A101D]'
                    : canClick
                    ? 'bg-[#1A2640] hover:bg-[#213050] border border-white/12 shadow-[0_6px_0_0_#0C1322] cursor-pointer'
                    : 'bg-[#141E33] border border-white/8 shadow-[0_5px_0_0_#0A101D] cursor-default'
                } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
              >
                {/* Ghost hover preview of active mark */}
                {cell === null && canClick && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none opacity-0 group-hover:opacity-20 transition-opacity font-display text-4xl sm:text-5xl font-bold ${
                      currentTurn === 'X' ? 'text-sky-400' : 'text-amber-400'
                    }`}
                  >
                    {currentTurn}
                  </span>
                )}

                {cell === 'X' && <MarkX isWinning={isWinningCell} />}
                {cell === 'O' && <MarkO isWinning={isWinningCell} />}
              </motion.button>
            );
          })}

          {/* Animated 3D Winning Strike-Through Line */}
          {winner && lineCoords && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
            >
              <motion.line
                x1={lineCoords.x1}
                y1={lineCoords.y1}
                x2={lineCoords.x2}
                y2={lineCoords.y2}
                stroke={lineColor}
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
                style={{
                  filter: `drop-shadow(0 0 8px ${lineColor})`,
                }}
              />
            </svg>
          )}
        </div>
      </motion.div>
    </div>
  );
}
