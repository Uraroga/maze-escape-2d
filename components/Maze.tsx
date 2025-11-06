
import React, { useRef, useEffect } from 'react';
import type { Cell } from '../types';

interface MazeProps {
    maze: Cell[][];
    playerPos: { row: number, col: number };
    lowDetail: boolean;
}

const Maze: React.FC<MazeProps> = ({ maze, playerPos, lowDetail }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameId = useRef<number>();
    const playerVisualPos = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const parent = canvas.parentElement;
        if(!parent) return;

        const size = Math.min(parent.clientWidth, parent.clientHeight);
        canvas.width = size;
        canvas.height = size;

        const rows = maze.length;
        const cols = maze[0].length;
        const cellSize = size / Math.max(rows, cols);
        const wallThickness = Math.max(1, cellSize / 10);
        
        const targetX = playerPos.col * cellSize + cellSize / 2;
        const targetY = playerPos.row * cellSize + cellSize / 2;

        if (playerVisualPos.current === null) {
            playerVisualPos.current = { x: targetX, y: targetY };
        }

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw maze
            ctx.strokeStyle = '#64748b'; // slate-500
            ctx.lineWidth = wallThickness;
            ctx.lineCap = 'round';
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const cell = maze[r][c];
                    const x = c * cellSize;
                    const y = r * cellSize;
                    if (cell.walls.top) {
                        ctx.beginPath();
                        ctx.moveTo(x, y);
                        ctx.lineTo(x + cellSize, y);
                        ctx.stroke();
                    }
                    if (cell.walls.right) {
                        ctx.beginPath();
                        ctx.moveTo(x + cellSize, y);
                        ctx.lineTo(x + cellSize, y + cellSize);
                        ctx.stroke();
                    }
                    if (cell.walls.bottom) {
                        ctx.beginPath();
                        ctx.moveTo(x + cellSize, y + cellSize);
                        ctx.lineTo(x, y + cellSize);
                        ctx.stroke();
                    }
                    if (cell.walls.left) {
                        ctx.beginPath();
                        ctx.moveTo(x, y + cellSize);
                        ctx.lineTo(x, y);
                        ctx.stroke();
                    }
                }
            }
            
            // Draw start and end points
            const startX = 0;
            const startY = 0;
            const endX = (cols - 1) * cellSize;
            const endY = (rows - 1) * cellSize;
            
            ctx.fillStyle = 'rgba(34, 197, 94, 0.5)'; // green-500 with opacity
            ctx.fillRect(startX, startY, cellSize, cellSize);

            ctx.fillStyle = 'rgba(239, 68, 68, 0.5)'; // red-500 with opacity
            ctx.fillRect(endX, endY, cellSize, cellSize);


            // Animate player
            if (playerVisualPos.current) {
                if (lowDetail) {
                    playerVisualPos.current.x = targetX;
                    playerVisualPos.current.y = targetY;
                } else {
                    const dx = targetX - playerVisualPos.current.x;
                    const dy = targetY - playerVisualPos.current.y;
                    if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
                        playerVisualPos.current.x += dx * 0.2;
                        playerVisualPos.current.y += dy * 0.2;
                    } else {
                        playerVisualPos.current.x = targetX;
                        playerVisualPos.current.y = targetY;
                    }
                }

                ctx.fillStyle = '#22d3ee'; // cyan-400
                ctx.beginPath();
                ctx.arc(playerVisualPos.current.x, playerVisualPos.current.y, cellSize * 0.3, 0, 2 * Math.PI);
                ctx.fill();
            }

            animationFrameId.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [maze, playerPos, lowDetail]);

    return <canvas ref={canvasRef} className="max-w-full max-h-full aspect-square" />;
};

export default Maze;
