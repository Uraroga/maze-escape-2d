
import React from 'react';

interface WinModalProps {
    moves: number;
    time: number;
    seed: number;
    rows: number;
    cols: number;
    onPlayAgain: () => void;
}

const WinModal: React.FC<WinModalProps> = ({ moves, time, seed, rows, cols, onPlayAgain }) => {
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-md text-center border-2 border-cyan-500">
                <h2 className="text-3xl sm:text-4xl font-bold text-cyan-400 mb-4">You Won!</h2>
                <p className="text-slate-300 mb-6">Congratulations on solving the maze!</p>
                
                <div className="grid grid-cols-2 gap-4 mb-6 text-left">
                    <div className="bg-slate-700 p-3 rounded-lg">
                        <p className="text-sm text-slate-400">Moves</p>
                        <p className="text-xl font-bold text-white">{moves}</p>
                    </div>
                    <div className="bg-slate-700 p-3 rounded-lg">
                        <p className="text-sm text-slate-400">Time</p>
                        <p className="text-xl font-bold text-white">{formatTime(time)}</p>
                    </div>
                    <div className="bg-slate-700 p-3 rounded-lg col-span-2">
                        <p className="text-sm text-slate-400">Size</p>
                        <p className="text-xl font-bold text-white">{rows} x {cols}</p>
                    </div>
                     <div className="bg-slate-700 p-3 rounded-lg col-span-2">
                        <p className="text-sm text-slate-400">Seed</p>
                        <p className="text-xl font-bold text-white break-words">{seed}</p>
                    </div>
                </div>

                <button 
                    onClick={onPlayAgain} 
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg"
                >
                    Play Again
                </button>
            </div>
        </div>
    );
};

export default WinModal;
