import React, { useState, useEffect, useRef } from 'react';
import { generateMaze } from '../services/mazeGenerator';
import type { Cell, Algorithm } from '../types';

interface PreGameScreenProps {
    onStartGame: (
        maze: Cell[][], 
        config: { rows: number, cols: number, seed: number, algorithm: Algorithm, lowDetail: boolean }
    ) => void;
}

const HelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={onClose}>
        <div 
            className="bg-slate-800 border border-slate-600 rounded-xl max-w-md w-full p-6 shadow-2xl relative" 
            onClick={e => e.stopPropagation()}
        >
            <button 
                onClick={onClose} 
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors text-xl leading-none"
                aria-label="Close Help"
            >
                &times;
            </button>
            
            <h2 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
                Help & Controls
            </h2>
            
            <div className="space-y-4 text-slate-300 text-sm">
                <div>
                    <h3 className="font-bold text-slate-100 mb-1">Goal</h3>
                    <p>Guide the view (cyan crosshair) from the <span className="text-emerald-400 font-bold">Green Start</span> to the <span className="text-red-400 font-bold">Red Goal</span>.</p>
                </div>

                <div>
                    <h3 className="font-bold text-slate-100 mb-1">Controls</h3>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-slate-700/50 p-2 rounded border border-slate-600">
                            <span className="block font-semibold text-cyan-200 mb-1 border-b border-slate-600 pb-1">Desktop</span>
                            <ul className="list-disc pl-3 space-y-1 mt-1">
                                <li><strong>WASD / Arrows:</strong> Move</li>
                                <li><strong>Shift:</strong> Run</li>
                                <li><strong>Mouse:</strong> Look</li>
                            </ul>
                        </div>
                        <div className="bg-slate-700/50 p-2 rounded border border-slate-600">
                            <span className="block font-semibold text-cyan-200 mb-1 border-b border-slate-600 pb-1">Mobile</span>
                            <ul className="list-disc pl-3 space-y-1 mt-1">
                                <li><strong>Left Stick:</strong> Move</li>
                                <li><strong>Right Side:</strong> Swipe Look</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="font-bold text-slate-100 mb-1">Generation & Settings</h3>
                    <p>Mazes are generated procedurally (DFS or Prim's). You can customize the dimensions and the random seed before starting.</p>
                </div>
            </div>

            <button 
                onClick={onClose} 
                className="mt-6 w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 rounded transition-colors"
            >
                Close
            </button>
        </div>
    </div>
);

const PreGameScreen: React.FC<PreGameScreenProps> = ({ onStartGame }) => {
    // Local State for Configuration
    const [rows, setRows] = useState(10);
    const [cols, setCols] = useState(10);
    const [seed, setSeed] = useState<number>(() => Date.now());
    const [seedInput, setSeedInput] = useState<string>(() => Date.now().toString());
    const [algorithm, setAlgorithm] = useState<Algorithm>('dfs');
    const [lowDetail, setLowDetail] = useState(false);
    
    // UI State
    const [showHelp, setShowHelp] = useState(false);
    
    // Preview State
    const [previewMaze, setPreviewMaze] = useState<Cell[][]>([]);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Update seed number when input changes (debounced slightly via logic or direct)
    useEffect(() => {
        const num = parseInt(seedInput, 10);
        if (!isNaN(num)) {
            setSeed(num);
        }
    }, [seedInput]);

    // Generate Preview Maze whenever config changes
    useEffect(() => {
        const maze = generateMaze(rows, cols, seed, algorithm);
        setPreviewMaze(maze);
    }, [rows, cols, seed, algorithm]);

    // Draw 2D Preview
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || previewMaze.length === 0) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const cellSize = Math.min(canvas.width / cols, canvas.height / rows);
        
        // Clear background
        ctx.fillStyle = '#1e293b'; // slate-800
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Center the maze in the canvas
        const offsetX = (canvas.width - cols * cellSize) / 2;
        const offsetY = (canvas.height - rows * cellSize) / 2;

        previewMaze.forEach(row => {
            row.forEach(cell => {
                const x = offsetX + cell.col * cellSize;
                const y = offsetY + cell.row * cellSize;

                // Floor
                ctx.fillStyle = '#334155'; // slate-700
                ctx.fillRect(x, y, cellSize, cellSize);

                // Walls
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#94a3b8'; // slate-400

                ctx.beginPath();
                if (cell.walls.top) {
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + cellSize, y);
                }
                if (cell.walls.bottom) {
                    ctx.moveTo(x, y + cellSize);
                    ctx.lineTo(x + cellSize, y + cellSize);
                }
                if (cell.walls.left) {
                    ctx.moveTo(x, y);
                    ctx.lineTo(x, y + cellSize);
                }
                if (cell.walls.right) {
                    ctx.moveTo(x + cellSize, y);
                    ctx.lineTo(x + cellSize, y + cellSize);
                }
                ctx.stroke();

                // Start Point
                if (cell.row === 0 && cell.col === 0) {
                    ctx.fillStyle = '#10b981';
                    ctx.fillRect(x + 4, y + 4, cellSize - 8, cellSize - 8);
                }
                // End Point
                if (cell.row === rows - 1 && cell.col === cols - 1) {
                    ctx.fillStyle = '#ef4444';
                    ctx.fillRect(x + 4, y + 4, cellSize - 8, cellSize - 8);
                }
            });
        });

    }, [previewMaze, rows, cols]);

    const handleRandomSeed = () => {
        const newSeed = Date.now();
        setSeedInput(newSeed.toString());
    };

    const handleStart = () => {
        onStartGame(previewMaze, { rows, cols, seed, algorithm, lowDetail });
    };

    return (
        <div className="flex flex-col lg:flex-row h-full">
            {/* Left Panel: Settings */}
            <div className="w-full lg:w-1/3 bg-slate-800 p-8 flex flex-col gap-6 overflow-y-auto border-r border-slate-700 shadow-2xl z-10">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-4xl font-bold text-cyan-400">Maze 3D</h1>
                    <button 
                        onClick={() => setShowHelp(true)}
                        className="w-8 h-8 rounded-full border-2 border-slate-500 text-slate-400 hover:text-cyan-400 hover:border-cyan-400 font-bold flex items-center justify-center transition-all"
                        title="Help"
                    >
                        ?
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Dimensions ({rows}x{cols})</label>
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <span className="text-xs text-slate-500">Rows</span>
                                <input 
                                    type="range" min="5" max="40" 
                                    value={rows} onChange={(e) => setRows(Number(e.target.value))} 
                                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" 
                                />
                            </div>
                            <div className="w-1/2">
                                <span className="text-xs text-slate-500">Cols</span>
                                <input 
                                    type="range" min="5" max="40" 
                                    value={cols} onChange={(e) => setCols(Number(e.target.value))} 
                                    className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" 
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Algorithm</label>
                        <select 
                            value={algorithm} 
                            onChange={(e) => setAlgorithm(e.target.value as Algorithm)} 
                            className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        >
                            <option value="dfs">Recursive Backtracker (Long Corridors)</option>
                            <option value="prim">Randomized Prim's (Many Dead Ends)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Seed</label>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={seedInput} 
                                onChange={(e) => setSeedInput(e.target.value)} 
                                className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white font-mono text-sm"
                            />
                            <button onClick={handleRandomSeed} className="bg-slate-700 px-3 rounded hover:bg-slate-600" title="Randomize">🎲</button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <input 
                            id="lowDetail" 
                            type="checkbox" 
                            checked={lowDetail} 
                            onChange={(e) => setLowDetail(e.target.checked)}
                            className="w-4 h-4 accent-cyan-500"
                        />
                        <label htmlFor="lowDetail" className="text-sm text-slate-300">Low Detail Mode (Performance)</label>
                    </div>
                </div>

                <div className="mt-auto pt-6">
                    <button 
                        onClick={handleStart}
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 px-6 rounded-lg text-xl shadow-lg transform transition hover:scale-[1.02] active:scale-95"
                    >
                        START GAME 3D
                    </button>
                    <p className="text-center text-xs text-slate-500 mt-2 mb-4">WASD to Move • Shift to Run</p>
                    
                    {/* Donation and Privacy Section */}
                    <div className="border-t border-slate-700/50 pt-4 flex flex-col items-center space-y-3">
                        <a 
                            href="https://paypal.me/uraroga" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="w-full bg-[#0070ba] hover:bg-[#003087] text-white font-semibold py-2 px-4 rounded text-center text-sm transition-colors flex items-center justify-center gap-2"
                        >
                            <span>♥</span> Donate
                        </a>
                        
                        <p className="text-[10px] text-slate-500 text-center leading-tight select-text">
                            Uses your Google AI Studio account. No data is collected
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Panel: 2D Preview */}
            <div className="w-full lg:w-2/3 bg-slate-900 flex items-center justify-center p-8 relative">
                <div className="absolute top-4 right-4 text-slate-500 font-mono text-sm">2D PREVIEW</div>
                <div className="bg-slate-800 p-4 rounded-xl shadow-2xl border border-slate-700">
                    <canvas 
                        ref={canvasRef} 
                        width={600} 
                        height={600} 
                        className="w-full max-w-[600px] h-auto aspect-square bg-slate-800 rounded"
                    />
                </div>
            </div>

            {/* Help Modal */}
            {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
        </div>
    );
};

export default PreGameScreen;