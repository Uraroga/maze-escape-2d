
import React from 'react';
import type { Direction } from '../types';

interface ControlsProps {
    onMove: (direction: Direction) => void;
}

const ArrowIcon: React.FC<{ rotation: string }> = ({ rotation }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-8 w-8 ${rotation}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" />
    </svg>
);

const Controls: React.FC<ControlsProps> = ({ onMove }) => {
    return (
        <div className="grid grid-cols-3 grid-rows-3 gap-2 w-48 mx-auto lg:hidden">
            <div className="col-start-2 row-start-1 flex justify-center items-center">
                <button onClick={() => onMove('up')} className="bg-slate-700 hover:bg-slate-600 active:bg-cyan-500 rounded-full p-3 transition-colors">
                    <ArrowIcon rotation="rotate-0" />
                </button>
            </div>
            <div className="col-start-1 row-start-2 flex justify-center items-center">
                <button onClick={() => onMove('left')} className="bg-slate-700 hover:bg-slate-600 active:bg-cyan-500 rounded-full p-3 transition-colors">
                    <ArrowIcon rotation="-rotate-90" />
                </button>
            </div>
            <div className="col-start-3 row-start-2 flex justify-center items-center">
                <button onClick={() => onMove('right')} className="bg-slate-700 hover:bg-slate-600 active:bg-cyan-500 rounded-full p-3 transition-colors">
                    <ArrowIcon rotation="rotate-90" />
                </button>
            </div>
            <div className="col-start-2 row-start-3 flex justify-center items-center">
                <button onClick={() => onMove('down')} className="bg-slate-700 hover:bg-slate-600 active:bg-cyan-500 rounded-full p-3 transition-colors">
                    <ArrowIcon rotation="rotate-180" />
                </button>
            </div>
        </div>
    );
};

export default Controls;
