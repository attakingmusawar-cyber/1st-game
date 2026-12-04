'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Play, User, Users, Volume2, VolumeX, Check } from 'lucide-react';
import type { Difficulty, GameMode, PlayerConfig } from '@/lib/gameLogic';
import { soundEngine } from '@/lib/soundEffects';

interface SetupScreenProps {
  initialConfig?: PlayerConfig | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartGame: (config: PlayerConfig) => void;
}

const DIFFICULTIES: {
  id: Difficulty;
  label: string;
  hint: string;
}[] = [
  { id: 'easy', label: 'Easy', hint: 'Casual' },
  { id: 'medium', label: 'Medium', hint: 'Balanced' },
  { id: 'hard', label: 'Hard', hint: 'Unbeatable' },
];

export default function SetupScreen({
  initialConfig,
  soundEnabled,
  onToggleSound,
  onStartGame,
}: SetupScreenProps) {
  const [player1Name, setPlayer1Name] = useState<string>(
    initialConfig?.player1Name ?? ''
  );
  const [mode, setMode] = useState<GameMode>(initialConfig?.mode ?? 'pvp');
  const [player2Name, setPlayer2Name] = useState<string>(
    initialConfig?.mode === 'pvp' ? initialConfig.player2Name : ''
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initialConfig?.difficulty ?? 'medium'
  );
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const player1InputRef = useRef<HTMLInputElement>(null);
  const player2InputRef = useRef<HTMLInputElement>(null);

  const trimmedP1 = player1Name.trim();
  const trimmedP2 = player2Name.trim();

  const p1Error =
    attemptedSubmit && trimmedP1.length === 0
      ? 'Please enter your name before starting.'
      : null;

  const p2Error =
    attemptedSubmit && mode === 'pvp' && trimmedP2.length === 0
      ? 'Please enter an opponent name before starting.'
      : null;

  const isFormValid =
    trimmedP1.length > 0 && (mode === 'cpu' || trimmedP2.length > 0);

  const handleModeSelect = (nextMode: GameMode) => {
    if (nextMode !== mode) {
      soundEngine.playClick(soundEnabled);
      setMode(nextMode);
      setAttemptedSubmit(false);
    }
  };

  const handleDifficultySelect = (nextDifficulty: Difficulty) => {
    if (nextDifficulty !== difficulty) {
      soundEngine.playClick(soundEnabled);
      setDifficulty(nextDifficulty);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (trimmedP1.length === 0) {
      player1InputRef.current?.focus();
      return;
    }

    if (mode === 'pvp' && trimmedP2.length === 0) {
      player2InputRef.current?.focus();
      return;
    }

    soundEngine.playClick(soundEnabled);
    onStartGame({
      player1Name: trimmedP1,
      player2Name: mode === 'cpu' ? 'COMPUTER' : trimmedP2,
      mode,
      difficulty,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#131C31] border border-white/10 shadow-md">
            <span className="font-display font-extrabold text-lg tracking-tight">
              <span className="text-sky-400">X</span>
              <span className="text-amber-400">O</span>
            </span>
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Tic Tac Toe Arena
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Match Setup · 3D Tactical Board
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#131C31] border border-white/10 text-xs sm:text-sm font-medium text-slate-200 hover:bg-[#1B2642] hover:border-white/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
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
      </div>

      {/* Setup Panel */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl bg-[#11182A]/95 border border-white/10 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)] p-5 sm:p-8 space-y-7"
      >
        {/* Step 1: YOUR NAME */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="player-one-name"
              className="text-sm font-semibold text-slate-200 flex items-center gap-2"
            >
              <User className="w-4 h-4 text-sky-400" />
              <span>1. Your Name</span>
            </label>
            <span className="text-xs font-medium text-sky-400">
              Plays as X
            </span>
          </div>

          <input
            ref={player1InputRef}
            id="player-one-name"
            name="player1Name"
            type="text"
            maxLength={24}
            autoComplete="off"
            value={player1Name}
            onChange={(e) => setPlayer1Name(e.target.value)}
            placeholder="Enter Your Name"
            aria-invalid={Boolean(p1Error)}
            aria-describedby={p1Error ? 'player-one-error' : undefined}
            className={`w-full px-4 py-3.5 rounded-xl bg-[#0B101D] text-white placeholder:text-slate-500 text-sm sm:text-base font-medium border transition-colors focus:outline-none focus:ring-2 ${
              p1Error
                ? 'border-rose-500/80 focus:ring-rose-500/30'
                : 'border-white/10 focus:border-sky-400/70 focus:ring-sky-400/20'
            }`}
          />

          {p1Error && (
            <p
              id="player-one-error"
              role="alert"
              className="text-xs font-medium text-rose-400"
            >
              {p1Error}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-white/8" />

        {/* Step 2: OPPONENT SELECTION */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-200">
              2. Select Opponent
            </span>
            <span className="text-xs font-medium text-amber-400">
              Opponent plays as O
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Opponent selection"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            {/* OPTION A: PLAY WITH ANOTHER PLAYER */}
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'pvp'}
              onClick={() => handleModeSelect('pvp')}
              className={`group relative text-left p-4 rounded-xl border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                mode === 'pvp'
                  ? 'bg-[#17223B] border-sky-400/60 shadow-[0_0_0_1px_rgba(56,189,248,0.25),0_12px_28px_-12px_rgba(56,189,248,0.35)]'
                  : 'bg-[#0C1220] border-white/10 hover:border-white/20 hover:bg-[#131B2E]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
                      mode === 'pvp'
                        ? 'bg-sky-500/15 border-sky-400/40 text-sky-400'
                        : 'bg-[#161F35] border-white/10 text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display font-semibold text-sm sm:text-base text-white">
                      Play with Another Player
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Same device · Local 2-Player
                    </div>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    mode === 'pvp'
                      ? 'bg-sky-400 border-sky-400 text-[#080C16]'
                      : 'border-white/20 bg-transparent'
                  }`}
                >
                  {mode === 'pvp' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
            </button>

            {/* OPTION B: PLAY WITH COMPUTER */}
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'cpu'}
              onClick={() => handleModeSelect('cpu')}
              className={`group relative text-left p-4 rounded-xl border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                mode === 'cpu'
                  ? 'bg-[#1B2238] border-amber-400/60 shadow-[0_0_0_1px_rgba(245,158,11,0.25),0_12px_28px_-12px_rgba(245,158,11,0.35)]'
                  : 'bg-[#0C1220] border-white/10 hover:border-white/20 hover:bg-[#131B2E]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
                      mode === 'cpu'
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-400'
                        : 'bg-[#161F35] border-white/10 text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display font-semibold text-sm sm:text-base text-white">
                      Play with Computer
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Solo vs AI · Choose difficulty
                    </div>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    mode === 'cpu'
                      ? 'bg-amber-400 border-amber-400 text-[#080C16]'
                      : 'border-white/20 bg-transparent'
                  }`}
                >
                  {mode === 'cpu' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
            </button>
          </div>

          {/* Dynamic Option Configuration Area */}
          <AnimatePresence mode="wait">
            {mode === 'pvp' ? (
              <motion.div
                key="pvp-config"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="pt-1 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="opponent-name"
                    className="text-sm font-medium text-slate-200"
                  >
                    Opponent Name
                  </label>
                  <span className="text-xs text-slate-400">
                    Player 1 (X) · Player 2 (O)
                  </span>
                </div>

                <input
                  ref={player2InputRef}
                  id="opponent-name"
                  name="player2Name"
                  type="text"
                  maxLength={24}
                  autoComplete="off"
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder="Enter Opponent Name"
                  aria-invalid={Boolean(p2Error)}
                  aria-describedby={p2Error ? 'opponent-error' : undefined}
                  className={`w-full px-4 py-3.5 rounded-xl bg-[#0B101D] text-white placeholder:text-slate-500 text-sm sm:text-base font-medium border transition-colors focus:outline-none focus:ring-2 ${
                    p2Error
                      ? 'border-rose-500/80 focus:ring-rose-500/30'
                      : 'border-white/10 focus:border-amber-400/70 focus:ring-amber-400/20'
                  }`}
                />

                {p2Error && (
                  <p
                    id="opponent-error"
                    role="alert"
                    className="text-xs font-medium text-rose-400"
                  >
                    {p2Error}
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="cpu-config"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="pt-1 space-y-3"
              >
                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#0B101D] border border-white/10">
                  <span className="text-xs sm:text-sm text-slate-400">
                    Opponent
                  </span>
                  <span className="text-sm font-semibold text-amber-400 tracking-wide">
                    COMPUTER (O)
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-200">
                      Difficulty Level
                    </span>
                    <span className="text-xs text-slate-400">
                      You (X) vs COMPUTER (O)
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Computer difficulty"
                    className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#0B101D] border border-white/10"
                  >
                    {DIFFICULTIES.map((level) => {
                      const active = difficulty === level.id;
                      return (
                        <button
                          key={level.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleDifficultySelect(level.id)}
                          className={`py-2.5 px-3 rounded-lg text-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                            active
                              ? 'bg-amber-500 text-[#080C16] font-bold shadow-sm'
                              : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                          }`}
                        >
                          <span className="block text-xs sm:text-sm leading-tight">
                            {level.label}
                          </span>
                          <span
                            className={`block text-[11px] mt-0.5 leading-tight ${
                              active ? 'text-[#080C16]/80' : 'text-slate-500'
                            }`}
                          >
                            {level.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Step 3: START GAME */}
        <div className="pt-1 space-y-2.5">
          <motion.button
            type="submit"
            whileHover={isFormValid ? { scale: 1.015, y: -1 } : undefined}
            whileTap={isFormValid ? { scale: 0.985 } : undefined}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className={`relative overflow-hidden w-full py-4 px-6 rounded-xl font-display font-bold text-base tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
              isFormValid
                ? 'bg-gradient-to-r from-sky-400 via-sky-500 to-amber-400 text-[#060911] shadow-[0_14px_34px_-8px_rgba(56,189,248,0.45)] hover:shadow-[0_18px_40px_-6px_rgba(56,189,248,0.6)]'
                : 'bg-[#1A243C] text-slate-400 border border-white/10 hover:bg-[#1F2B47]'
            }`}
          >
            {isFormValid && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-120%' }}
                animate={{ x: '220%' }}
                transition={{
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  duration: 1.4,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12"
              />
            )}
            <Play className="w-5 h-5 fill-current shrink-0" />
            <span className="whitespace-nowrap">START GAME</span>
          </motion.button>

          {!isFormValid && !attemptedSubmit && (
            <p className="text-center text-xs text-slate-500">
              {mode === 'pvp'
                ? 'Enter both player names to begin the match.'
                : 'Enter your name to begin the match against COMPUTER.'}
            </p>
          )}
        </div>
      </form>
    </motion.div>
  );
}
