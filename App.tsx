import React, { useState } from 'react';
import type { Cell, Algorithm } from './types';
import PreGameScreen from './components/PreGameScreen';
import GameScreen from './components/GameScreen';

type GamePhase = 'setup' | 'game';

const App: React.FC = () => {
    const [phase, setPhase] = useState<GamePhase>('setup');
    
    // Game Data State
    // We lift the Maze data here so it persists when switching to Game phase
    // but is generated in the PreGame phase.
    const [activeMaze, setActiveMaze] = useState<Cell[][]>([]);
    const [activeConfig, setActiveConfig] = useState<{
        rows: number;
        cols: number;
        seed: number;
        algorithm: Algorithm;
        lowDetail: boolean;
    } | null>(null);

    const handleStartGame = (maze: Cell[][], config: { rows: number, cols: number, seed: number, algorithm: Algorithm, lowDetail: boolean }) => {
        setActiveMaze(maze);
        setActiveConfig(config);
        setPhase('game');
    };

    const handleExitGame = () => {
        // Cleaning up the state to return to menu
        setPhase('setup');
        // Optional: keep activeConfig if you want to remember settings, 
        // or clear it if you want a fresh start. We keep it implicitly via PreGameScreen defaults if needed,
        // but here we just switch views.
    };

    return (
        <div className="w-full h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
            {phase === 'setup' && (
                <PreGameScreen onStartGame={handleStartGame} />
            )}

            {phase === 'game' && activeMaze.length > 0 && activeConfig && (
                <GameScreen 
                    maze={activeMaze}
                    config={activeConfig}
                    onExit={handleExitGame}
                />
            )}
        </div>
    );
};

export default App;