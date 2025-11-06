
import React, { useState } from 'react';
import type { Algorithm } from '../types';

interface SettingsProps {
    rows: number;
    setRows: (rows: number) => void;
    cols: number;
    setCols: (cols: number) => void;
    currentSeed: number;
    algorithm: Algorithm;
    setAlgorithm: (algo: Algorithm) => void;
    onNewGame: (rows: number, cols: number, seed: number, algo: Algorithm) => void;
    lowDetail: boolean;
    setLowDetail: (low: boolean) => void;
}

const Settings: React.FC<SettingsProps> = ({
    rows, setRows, cols, setCols, currentSeed, algorithm, setAlgorithm, onNewGame, lowDetail, setLowDetail
}) => {
    const [seedInput, setSeedInput] = useState<string>(currentSeed.toString());

    const handleNewGameRandom = () => {
        const newSeed = Date.now();
        setSeedInput(newSeed.toString());
        onNewGame(rows, cols, newSeed, algorithm);
    };
    
    const handleNewGameWithSeed = () => {
        const newSeed = parseInt(seedInput, 10);
        if (!isNaN(newSeed)) {
            onNewGame(rows, cols, newSeed, algorithm);
        }
    };
    
    const copySeed = () => {
        navigator.clipboard.writeText(currentSeed.toString());
    };

    return (
        <div className="bg-slate-700 p-4 rounded-lg space-y-4">
            <h2 className="text-lg font-semibold text-slate-300">Settings</h2>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="rows" className="block text-sm font-medium text-slate-400">Rows: {rows}</label>
                    <input type="range" id="rows" min="5" max="100" value={rows} onChange={(e) => setRows(Number(e.target.value))} className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer" />
                </div>
                <div>
                    <label htmlFor="cols" className="block text-sm font-medium text-slate-400">Cols: {cols}</label>
                    <input type="range" id="cols" min="5" max="100" value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer" />
                </div>
            </div>

            <div>
                <label htmlFor="algorithm" className="block text-sm font-medium text-slate-400">Algorithm</label>
                <select id="algorithm" value={algorithm} onChange={(e) => setAlgorithm(e.target.value as Algorithm)} className="bg-slate-800 border border-slate-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5">
                    <option value="dfs">Recursive Backtracker (DFS)</option>
                    <option value="prim">Randomized Prim's</option>
                </select>
            </div>
            
            <div>
                 <label htmlFor="seed" className="block text-sm font-medium text-slate-400">Seed</label>
                 <div className="flex gap-2">
                    <input type="text" id="seed" value={seedInput} onChange={(e) => setSeedInput(e.target.value)} className="bg-slate-800 border border-slate-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5" />
                    <button onClick={copySeed} className="p-2.5 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm" title="Copy Current Seed">📋</button>
                 </div>
            </div>
            
            <div className="flex items-center">
                <input id="low-detail" type="checkbox" checked={lowDetail} onChange={(e) => setLowDetail(e.target.checked)} className="w-4 h-4 text-cyan-600 bg-gray-100 border-gray-300 rounded focus:ring-cyan-500" />
                <label htmlFor="low-detail" className="ml-2 text-sm font-medium text-slate-300">Low Detail Mode</label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button onClick={handleNewGameWithSeed} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">New Game with Seed</button>
                <button onClick={handleNewGameRandom} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">New Random Game</button>
            </div>
        </div>
    );
};

export default Settings;
