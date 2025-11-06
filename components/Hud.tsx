
import React from 'react';

interface HudProps {
    moves: number;
    time: number;
}

const Hud: React.FC<HudProps> = ({ moves, time }) => {
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-slate-700 p-3 rounded-lg">
                <p className="text-sm text-slate-400">Moves</p>
                <p className="text-2xl font-bold text-white">{moves}</p>
            </div>
            <div className="bg-slate-700 p-3 rounded-lg">
                <p className="text-sm text-slate-400">Time</p>
                <p className="text-2xl font-bold text-white">{formatTime(time)}</p>
            </div>
        </div>
    );
};

export default Hud;
