'use client';

import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import SetupScreen from '@/components/SetupScreen';
import GameArena from '@/components/GameArena';
import type { PlayerConfig } from '@/lib/gameLogic';
import { soundEngine } from '@/lib/soundEffects';

export default function HomePage() {
  const [matchConfig, setMatchConfig] = useState<PlayerConfig | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      soundEngine.playClick(true);
    }
  };

  const handleStartGame = (config: PlayerConfig) => {
    setMatchConfig(config);
  };

  const handleNewMatch = () => {
    setMatchConfig(null);
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#080C16] flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      {/* Subtle atmospheric arena lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-sky-500/10 blur-[130px]" />
        <div className="absolute -bottom-48 left-1/2 -translate-x-1/2 w-[680px] h-[380px] rounded-full bg-amber-500/8 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {matchConfig === null ? (
            <SetupScreen
              key="setup-screen"
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onStartGame={handleStartGame}
            />
          ) : (
            <GameArena
              key="game-arena"
              config={matchConfig}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onNewMatch={handleNewMatch}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
