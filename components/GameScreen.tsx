import React, { useState, useEffect, useRef } from 'react';
import type { Cell, Algorithm } from '../types';
import Maze from './Maze';
import Hud from './Hud';
import WinModal from './WinModal';
import MobileControls from './MobileControls';

interface GameScreenProps {
    maze: Cell[][];
    config: {
        rows: number;
        cols: number;
        seed: number;
        algorithm: Algorithm;
        lowDetail: boolean;
    };
    onExit: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ maze, config, onExit }) => {
    const [moves, setMoves] = useState(0);
    const [time, setTime] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'won'>('playing');
    const timerInterval = useRef<number | null>(null);
    const [isMobile, setIsMobile] = useState(false);

    // Shared Input Ref: Bridges Mobile Controls and R3F Loop
    // Added 'isLooking' to track if the user is actively swiping for look controls
    const inputRef = useRef({
        movement: { x: 0, y: 0 }, // x: side, y: fwd/back
        look: { yaw: 0, pitch: 0 }, // accumulated deltas
        isLooking: false // active touch state for auto-centering
    });

    const endPos = { row: config.rows - 1, col: config.cols - 1 };

    useEffect(() => {
        // Simple mobile detection
        const checkMobile = () => {
            const userAgent = typeof window.navigator === "undefined" ? "" : navigator.userAgent;
            const mobile = Boolean(
                userAgent.match(
                    /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i
                )
            );
            setIsMobile(mobile);
        };
        checkMobile();

        timerInterval.current = window.setInterval(() => {
            setTime(t => t + 1);
        }, 1000);

        return () => {
            if (timerInterval.current) clearInterval(timerInterval.current);
        };
    }, []);

    // Stop timer on win
    useEffect(() => {
        if (gameState === 'won' && timerInterval.current) {
            clearInterval(timerInterval.current);
            if (!isMobile) document.exitPointerLock();
        }
    }, [gameState, isMobile]);

    const handleWin = () => {
        if (gameState !== 'won') setGameState('won');
    };

    const handleExit = () => {
        if (timerInterval.current) clearInterval(timerInterval.current);
        if (!isMobile) document.exitPointerLock(); 
        
        // Input Ref reset is handled automatically on re-mount, 
        // but explicit cleanup can happen here if needed.
        onExit();
    };

    return (
        <div className="relative w-full h-full select-none">
            {/* 3D Viewport */}
            <div className="absolute inset-0 z-0">
                <Maze 
                    maze={maze}
                    endPos={endPos}
                    lowDetail={config.lowDetail}
                    gameState={gameState === 'won' ? 'won' : 'playing'}
                    onWin={handleWin}
                    isOverlayOpen={gameState === 'won'}
                    inputRef={inputRef}
                    isMobile={isMobile}
                />
            </div>

            {/* HUD (Top Left) */}
            <div className="absolute top-4 left-4 z-10 pointer-events-none">
                <Hud moves={moves} time={time} />
            </div>

            {/* Exit Button (Top Right) */}
            {/* FIX: Z-Index increased to [60] to ensure it sits ABOVE the MobileControls layer (z-50) */}
            <div className="absolute top-4 right-4 z-[60] pointer-events-auto">
                <button 
                    onClick={handleExit}
                    // FIX: Added 'touch-manipulation' to disable double-tap-to-zoom delay on mobile browsers
                    className="bg-red-900/80 hover:bg-red-700 text-red-100 border border-red-500 font-bold py-2 px-4 rounded shadow-lg backdrop-blur-sm transition-colors touch-manipulation active:scale-95 transform"
                >
                    EXIT
                </button>
            </div>

            {/* Mobile Controls Overlay */}
            {isMobile && gameState === 'playing' && (
                <MobileControls inputRef={inputRef} />
            )}

            {/* Desktop Controls Hint (Bottom Left) - Only if NOT mobile */}
            {!isMobile && (
                <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
                    <div className="text-xs text-slate-400 bg-slate-800/80 p-3 rounded backdrop-blur-sm border border-slate-700">
                        <p className="font-bold text-slate-200 mb-1">CONTROLS</p>
                        <p>WASD / Arrows to Move</p>
                        <p>SHIFT to Run</p>
                        <p>Click to Capture Mouse</p>
                    </div>
                </div>
            )}

            {/* Win Modal Overlay */}
            {gameState === 'won' && (
                <WinModal 
                    moves={moves}
                    time={time}
                    seed={config.seed}
                    rows={config.rows}
                    cols={config.cols}
                    onPlayAgain={onExit}
                />
            )}
        </div>
    );
};

export default GameScreen;