
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateMaze } from './services/mazeGenerator';
import type { Cell, Algorithm, Direction } from './types';
import Maze from './components/Maze';
import Hud from './components/Hud';
import Controls from './components/Controls';
import Settings from './components/Settings';
import WinModal from './components/WinModal';

const App: React.FC = () => {
    const [rows, setRows] = useState(15);
    const [cols, setCols] = useState(15);
    const [seed, setSeed] = useState<number>(() => Date.now());
    const [algorithm, setAlgorithm] = useState<Algorithm>('dfs');
    const [maze, setMaze] = useState<Cell[][]>([]);
    const [playerPos, setPlayerPos] = useState({ row: 0, col: 0 });
    const [moves, setMoves] = useState(0);
    const [time, setTime] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'won'>('playing');
    const [lowDetail, setLowDetail] = useState(false);

    const timerInterval = useRef<number | null>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const endPos = { row: rows - 1, col: cols - 1 };

    const startGame = useCallback((newRows: number, newCols: number, newSeed: number, newAlgo: Algorithm) => {
        setRows(newRows);
        setCols(newCols);
        setSeed(newSeed);
        setAlgorithm(newAlgo);
        setMaze(generateMaze(newRows, newCols, newSeed, newAlgo));
        setPlayerPos({ row: 0, col: 0 });
        setMoves(0);
        setTime(0);
        setGameState('playing');
        
        if (timerInterval.current) clearInterval(timerInterval.current);
        timerInterval.current = window.setInterval(() => {
            setTime(prevTime => prevTime + 1);
        }, 1000);
    }, []);

    useEffect(() => {
        startGame(rows, cols, seed, algorithm);
        return () => {
            if (timerInterval.current) clearInterval(timerInterval.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); 

    useEffect(() => {
        if (gameState === 'won' && timerInterval.current) {
            clearInterval(timerInterval.current);
        }
    }, [gameState]);
    
    const handleMove = useCallback((direction: Direction) => {
        if (gameState !== 'playing') return;

        const { row, col } = playerPos;
        const currentCell = maze[row]?.[col];
        if (!currentCell) return;

        let moved = false;
        const newPos = { ...playerPos };

        if (direction === 'up' && !currentCell.walls.top) {
            newPos.row -= 1;
            moved = true;
        } else if (direction === 'down' && !currentCell.walls.bottom) {
            newPos.row += 1;
            moved = true;
        } else if (direction === 'left' && !currentCell.walls.left) {
            newPos.col -= 1;
            moved = true;
        } else if (direction === 'right' && !currentCell.walls.right) {
            newPos.col += 1;
            moved = true;
        }

        if (moved) {
            setPlayerPos(newPos);
            setMoves(prev => prev + 1);
            if (newPos.row === endPos.row && newPos.col === endPos.col) {
                setGameState('won');
            }
        }
    }, [gameState, playerPos, maze, endPos.row, endPos.col]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const keyMap: { [key: string]: Direction } = {
                ArrowUp: 'up', w: 'up',
                ArrowDown: 'down', s: 'down',
                ArrowLeft: 'left', a: 'left',
                ArrowRight: 'right', d: 'right',
            };
            const direction = keyMap[e.key];
            if (direction) {
                e.preventDefault();
                handleMove(direction);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleMove]);

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
        if (!touchStartRef.current) return;
        const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
        const dx = touchEnd.x - touchStartRef.current.x;
        const dy = touchEnd.y - touchStartRef.current.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) < 50) return; // Ignore small taps

        if (absDx > absDy) {
            handleMove(dx > 0 ? 'right' : 'left');
        } else {
            handleMove(dy > 0 ? 'down' : 'up');
        }
        touchStartRef.current = null;
    };

    const handleNewGame = () => {
        startGame(rows, cols, Date.now(), algorithm);
    };

    return (
        <div className="flex flex-col lg:flex-row h-screen w-screen bg-slate-900 font-sans p-2 sm:p-4 gap-4" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <div className="flex-grow flex items-center justify-center relative overflow-hidden bg-black rounded-lg shadow-2xl">
                {maze.length > 0 && (
                    <Maze 
                        maze={maze}
                        playerPos={playerPos}
                        lowDetail={lowDetail}
                    />
                )}
            </div>
            <div className="flex flex-col w-full lg:w-80 xl:w-96 bg-slate-800 p-4 rounded-lg shadow-2xl gap-4 justify-between">
                <div className="flex flex-col gap-4">
                    <h1 className="text-3xl font-bold text-cyan-400 text-center">2D Maze Game</h1>
                    <Hud moves={moves} time={time} />
                    <Settings 
                        rows={rows}
                        setRows={setRows}
                        cols={cols}
                        setCols={setCols}
                        currentSeed={seed}
                        algorithm={algorithm}
                        setAlgorithm={setAlgorithm}
                        onNewGame={startGame}
                        lowDetail={lowDetail}
                        setLowDetail={setLowDetail}
                    />
                </div>
                <Controls onMove={handleMove} />
            </div>
            {gameState === 'won' && (
                <WinModal 
                    moves={moves}
                    time={time}
                    seed={seed}
                    rows={rows}
                    cols={cols}
                    onPlayAgain={handleNewGame}
                />
            )}
        </div>
    );
};

export default App;
