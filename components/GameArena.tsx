'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Cpu,
  PlusCircle,
  RotateCcw,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  ArrowRight,
  Handshake,
} from 'lucide-react';
import {
  evaluateBoard,
  getComputerMove,
  type CellValue,
  type PlayerConfig,
  type PlayerSymbol,
} from '@/lib/gameLogic';
import { soundEngine } from '@/lib/soundEffects';
import GameBoard3D from './GameBoard3D';
import ConfettiCanvas from './ConfettiCanvas';

interface GameArenaProps {
  config: PlayerConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNewMatch: () => void;
}

interface MatchScores {
  X: number;
  O: number;
  draws: number;
}

const EMPTY_BOARD: CellValue[] = Array(9).fill(null);

export default function GameArena({
  config,
  soundEnabled,
  onToggleSound,
  onNewMatch,
}: GameArenaProps) {
  const [board, setBoard] = useState<CellValue[]>(EMPTY_BOARD);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [startingSymbol, setStartingSymbol] = useState<PlayerSymbol>('X');
  const [currentTurn, setCurrentTurn] = useState<PlayerSymbol>('X');
  const [scores, setScores] = useState<MatchScores>({ X: 0, O: 0, draws: 0 });
  const [confettiKey, setConfettiKey] = useState<number>(0);

  const cpuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outcomeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boardRef = useRef<CellValue[]>(board);
  const turnRef = useRef<PlayerSymbol>(currentTurn);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    turnRef.current = currentTurn;
  }, [currentTurn]);

  const outcome = evaluateBoard(board);

  const clearTimers = useCallback(() => {
    if (cpuTimerRef.current !== null) {
      clearTimeout(cpuTimerRef.current);
      cpuTimerRef.current = null;
    }
    if (outcomeTimerRef.current !== null) {
      clearTimeout(outcomeTimerRef.current);
      outcomeTimerRef.current = null;
    }
  }, []);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const applyMove = useCallback(
    (index: number, symbol: PlayerSymbol) => {
      if (index < 0 || index > 8) return;
      const currentBoard = boardRef.current;
      if (currentBoard[index] !== null) return;
      if (evaluateBoard(currentBoard).status !== 'PLAYING') return;
      if (turnRef.current !== symbol) return;

      const next = [...currentBoard];
      next[index] = symbol;
      boardRef.current = next;
      setBoard(next);

      if (symbol === 'X') {
        soundEngine.playMoveX(soundEnabled);
      } else {
        soundEngine.playMoveO(soundEnabled);
      }

      const nextOutcome = evaluateBoard(next);
      if (nextOutcome.status === 'WIN') {
        const winningSymbol = nextOutcome.winner;
        setScores((s) => ({
          ...s,
          [winningSymbol]: s[winningSymbol] + 1,
        }));
        setConfettiKey((k) => k + 1);
        outcomeTimerRef.current = setTimeout(
          () => soundEngine.playWin(soundEnabled),
          140
        );
      } else if (nextOutcome.status === 'DRAW') {
        setScores((s) => ({ ...s, draws: s.draws + 1 }));
        outcomeTimerRef.current = setTimeout(
          () => soundEngine.playDraw(soundEnabled),
          140
        );
      } else {
        const nextTurn: PlayerSymbol = symbol === 'X' ? 'O' : 'X';
        turnRef.current = nextTurn;
        setCurrentTurn(nextTurn);
      }
    },
    [soundEnabled]
  );

  // Trigger computer move when it is O's turn in CPU mode
  useEffect(() => {
    if (cpuTimerRef.current !== null) {
      clearTimeout(cpuTimerRef.current);
      cpuTimerRef.current = null;
    }

    if (
      config.mode === 'cpu' &&
      outcome.status === 'PLAYING' &&
      currentTurn === 'O'
    ) {
      cpuTimerRef.current = setTimeout(() => {
        const move = getComputerMove(boardRef.current, config.difficulty);
        if (move !== null) {
          applyMove(move, 'O');
        }
      }, 480);
    }

    return () => {
      if (cpuTimerRef.current !== null) {
        clearTimeout(cpuTimerRef.current);
        cpuTimerRef.current = null;
      }
    };
  }, [
    board,
    config.difficulty,
    config.mode,
    currentTurn,
    outcome.status,
    applyMove,
  ]);

  const handleCellClick = (index: number) => {
    if (outcome.status !== 'PLAYING') return;
    if (config.mode === 'cpu' && currentTurn === 'O') return;
    if (board[index] !== null) return;
    applyMove(index, currentTurn);
  };

  // Restart current game board while preserving names and scoreboard
  const handleRestartGame = () => {
    clearTimers();
    soundEngine.playClick(soundEnabled);
    const freshBoard = [...EMPTY_BOARD];
    boardRef.current = freshBoard;
    turnRef.current = startingSymbol;
    setBoard(freshBoard);
    setCurrentTurn(startingSymbol);
  };

  // Start next round while keeping entered names and cumulative scoreboard
  const handleNextRound = () => {
    clearTimers();
    soundEngine.playClick(soundEnabled);
    const nextStarter: PlayerSymbol = startingSymbol === 'X' ? 'O' : 'X';
    const freshBoard = [...EMPTY_BOARD];
    boardRef.current = freshBoard;
    turnRef.current = nextStarter;
    setStartingSymbol(nextStarter);
    setCurrentTurn(nextStarter);
    setRoundNumber((r) => r + 1);
    setBoard(freshBoard);
  };

  const handleNewMatch = () => {
    clearTimers();
    soundEngine.playClick(soundEnabled);
    onNewMatch();
  };

  const activePlayerName =
    currentTurn === 'X' ? config.player1Name : config.player2Name;

  const winnerName =
    outcome.status === 'WIN'
      ? outcome.winner === 'X'
        ? config.player1Name
        : config.player2Name
      : null;

  const difficultyLabel =
    config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-3xl mx-auto"
    >
      <ConfettiCanvas
        key={confettiKey}
        active={outcome.status === 'WIN'}
        accentColor={outcome.winner === 'O' ? 'amber' : 'sky'}
      />

      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            Tic Tac Toe Arena
          </h1>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 mt-0.5">
            <span>Round {roundNumber}</span>
            <span aria-hidden="true">·</span>
            <span>
              {config.mode === 'cpu'
                ? `vs COMPUTER (${difficultyLabel})`
                : 'Local Two-Player'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#131C31] border border-white/10 text-xs sm:text-sm font-medium text-slate-200 hover:bg-[#1B2642] hover:border-white/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-sky-400" />
                <span>Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>Sound Off</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRestartGame}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#131C31] border border-white/10 text-xs sm:text-sm font-medium text-slate-200 hover:bg-[#1B2642] hover:border-white/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <RotateCcw className="w-4 h-4 text-slate-300" />
            <span>Restart Game</span>
          </button>

          <button
            type="button"
            onClick={handleNewMatch}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#131C31] border border-white/10 text-xs sm:text-sm font-medium text-slate-200 hover:bg-[#1B2642] hover:border-white/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <PlusCircle className="w-4 h-4 text-amber-400" />
            <span>New Match</span>
          </button>
        </div>
      </div>

      {/* Scoreboard: Player Names Explicitly Displayed Above Their Respective Scores */}
      <div
        aria-label="Match scoreboard"
        className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-5"
      >
        {/* Player 1 (X) */}
        <div
          className={`rounded-2xl p-3.5 sm:p-4 border transition-all ${
            outcome.status === 'WIN' && outcome.winner === 'X'
              ? 'bg-[#142942] border-sky-400 shadow-[0_0_24px_-6px_rgba(56,189,248,0.5)]'
              : outcome.status === 'PLAYING' && currentTurn === 'X'
              ? 'bg-[#142038] border-sky-400/60 shadow-[0_10px_24px_-12px_rgba(56,189,248,0.4)]'
              : 'bg-[#11182A] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>Player X</span>
            </span>
            {outcome.status === 'PLAYING' && currentTurn === 'X' && (
              <span className="text-[11px] font-semibold text-sky-300">
                Turn
              </span>
            )}
          </div>
          <div
            title={config.player1Name}
            className="font-display font-bold text-sm sm:text-base text-white truncate"
          >
            {config.player1Name}
          </div>
          <div className="font-mono-num text-2xl sm:text-3xl font-bold text-sky-400 mt-1">
            {scores.X}
          </div>
        </div>

        {/* Draws */}
        <div className="rounded-2xl p-3.5 sm:p-4 bg-[#11182A] border border-white/10 flex flex-col justify-between text-center">
          <div className="text-xs font-semibold text-slate-400 mb-1">
            Round {roundNumber}
          </div>
          <div className="font-display font-bold text-sm sm:text-base text-slate-300">
            Draws
          </div>
          <div className="font-mono-num text-2xl sm:text-3xl font-bold text-slate-200 mt-1">
            {scores.draws}
          </div>
        </div>

        {/* Opponent (O) */}
        <div
          className={`rounded-2xl p-3.5 sm:p-4 border transition-all ${
            outcome.status === 'WIN' && outcome.winner === 'O'
              ? 'bg-[#2C2314] border-amber-400 shadow-[0_0_24px_-6px_rgba(245,158,11,0.5)]'
              : outcome.status === 'PLAYING' && currentTurn === 'O'
              ? 'bg-[#1E2133] border-amber-400/60 shadow-[0_10px_24px_-12px_rgba(245,158,11,0.4)]'
              : 'bg-[#11182A] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              {config.mode === 'cpu' ? (
                <Cpu className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Users className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Player O</span>
            </span>
            {outcome.status === 'PLAYING' && currentTurn === 'O' && (
              <span className="text-[11px] font-semibold text-amber-300">
                {config.mode === 'cpu' ? 'Thinking' : 'Turn'}
              </span>
            )}
          </div>
          <div
            title={config.player2Name}
            className="font-display font-bold text-sm sm:text-base text-white truncate"
          >
            {config.player2Name}
          </div>
          <div className="font-mono-num text-2xl sm:text-3xl font-bold text-amber-400 mt-1">
            {scores.O}
          </div>
        </div>
      </div>

      {/* Turn & Outcome Status Banner */}
      <div className="mb-5 min-h-[60px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {outcome.status === 'WIN' ? (
            <motion.div
              key="win-banner"
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3 ${
                outcome.winner === 'X'
                  ? 'bg-[#12263E] border-sky-400/50'
                  : 'bg-[#292013] border-amber-400/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    outcome.winner === 'X'
                      ? 'bg-sky-400/20 text-sky-300'
                      : 'bg-amber-400/20 text-amber-300'
                  }`}
                >
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-base sm:text-lg text-white">
                    {winnerName} Wins!
                  </div>
                  <div className="text-xs text-slate-300">
                    {outcome.winner} claimed Round {roundNumber}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextRound}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-bold text-sm text-[#080C16] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  outcome.winner === 'X'
                    ? 'bg-sky-400 focus-visible:outline-sky-300'
                    : 'bg-amber-400 focus-visible:outline-amber-300'
                }`}
              >
                <span>Play Next Round</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ) : outcome.status === 'DRAW' ? (
            <motion.div
              key="draw-banner"
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="w-full rounded-2xl px-4 py-3 border bg-[#151D30] border-white/15 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-slate-200 flex items-center justify-center shrink-0">
                  <Handshake className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-base sm:text-lg text-white">
                    Round Draw!
                  </div>
                  <div className="text-xs text-slate-400">
                    Neither {config.player1Name} nor {config.player2Name} broke
                    through
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-white font-display font-bold text-sm text-[#080C16] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Play Next Round</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`turn-${currentTurn}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#11182A] border border-white/10"
            >
              <span
                className={`font-display font-extrabold text-base ${
                  currentTurn === 'X' ? 'text-sky-400' : 'text-amber-400'
                }`}
              >
                {currentTurn}
              </span>
              <span className="text-sm sm:text-base font-semibold text-white">
                {config.mode === 'cpu' && currentTurn === 'O'
                  ? 'COMPUTER is thinking...'
                  : `${activePlayerName}'s Turn`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3D Animated Game Board */}
      <GameBoard3D
        board={board}
        winningLine={outcome.status === 'WIN' ? outcome.line : null}
        winner={outcome.status === 'WIN' ? outcome.winner : null}
        isDraw={outcome.status === 'DRAW'}
        disabled={
          outcome.status !== 'PLAYING' ||
          (config.mode === 'cpu' && currentTurn === 'O')
        }
        currentTurn={currentTurn}
        onCellClick={handleCellClick}
      />

      {/* Match Footer Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <span>
          <strong className="text-sky-400 font-semibold">X</strong>{' '}
          {config.player1Name}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          <strong className="text-amber-400 font-semibold">O</strong>{' '}
          {config.player2Name}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          First move this round:{' '}
          <strong className="text-slate-200 font-medium">
            {startingSymbol === 'X' ? config.player1Name : config.player2Name}
          </strong>
        </span>
      </div>
    </motion.div>
  );
}
