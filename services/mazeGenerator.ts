
import type { Cell, Algorithm } from '../types';

// Simple mulberry32 PRNG for seeded random numbers
const mulberry32 = (seed: number) => {
    return () => {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
};

/**
 * Generates a maze grid using a specified algorithm.
 * @param rows - Number of rows in the maze.
 * @param cols - Number of columns in the maze.
 * @param seed - Optional seed for the random number generator for reproducibility.
 * @param algorithm - The algorithm to use ('dfs' or 'prim').
 * @returns A 2D array of Cell objects representing the maze.
 */
export const generateMaze = (rows: number, cols: number, seed: number, algorithm: Algorithm): Cell[][] => {
    const random = mulberry32(seed);
    const grid: Cell[][] = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => ({
            row: r,
            col: c,
            walls: { top: true, right: true, bottom: true, left: true },
            visited: false,
        }))
    );

    if (algorithm === 'dfs') {
        generateDFS(grid, random);
    } else {
        generatePrim(grid, random);
    }
    
    return grid;
};

// --- Recursive Backtracker (DFS) Implementation ---

const generateDFS = (grid: Cell[][], random: () => number) => {
    const stack: Cell[] = [];
    const startCell = grid[0][0];
    startCell.visited = true;
    stack.push(startCell);

    while (stack.length > 0) {
        const current = stack[stack.length - 1];
        const neighbors = getUnvisitedNeighbors(current, grid);

        if (neighbors.length > 0) {
            const randomIndex = Math.floor(random() * neighbors.length);
            const next = neighbors[randomIndex];
            removeWall(current, next);
            next.visited = true;
            stack.push(next);
        } else {
            stack.pop();
        }
    }
};


// --- Randomized Prim's Algorithm Implementation ---

const generatePrim = (grid: Cell[][], random: () => number) => {
    const frontiers: Cell[] = [];
    const rows = grid.length;
    const cols = grid[0].length;
    
    // Start at a random cell
    const startRow = Math.floor(random() * rows);
    const startCol = Math.floor(random() * cols);
    const startCell = grid[startRow][startCol];
    startCell.visited = true;

    const neighbors = getAllNeighbors(startCell, grid);
    frontiers.push(...neighbors);
    
    while (frontiers.length > 0) {
        const randomIndex = Math.floor(random() * frontiers.length);
        const current = frontiers.splice(randomIndex, 1)[0];

        if (current.visited) continue;
        
        const visitedNeighbors = getVisitedNeighbors(current, grid);
        if (visitedNeighbors.length > 0) {
            const neighborToConnect = visitedNeighbors[Math.floor(random() * visitedNeighbors.length)];
            removeWall(current, neighborToConnect);
            current.visited = true;

            const newFrontiers = getUnvisitedNeighbors(current, grid);
            frontiers.push(...newFrontiers);
        }
    }
};


// --- Helper Functions ---

const getUnvisitedNeighbors = (cell: Cell, grid: Cell[][]): Cell[] => {
    const neighbors: Cell[] = [];
    const { row, col } = cell;
    const rows = grid.length;
    const cols = grid[0].length;

    if (row > 0 && !grid[row - 1][col].visited) neighbors.push(grid[row - 1][col]);
    if (row < rows - 1 && !grid[row + 1][col].visited) neighbors.push(grid[row + 1][col]);
    if (col > 0 && !grid[row][col - 1].visited) neighbors.push(grid[row][col - 1]);
    if (col < cols - 1 && !grid[row][col + 1].visited) neighbors.push(grid[row][col + 1]);

    return neighbors;
};

const getVisitedNeighbors = (cell: Cell, grid: Cell[][]): Cell[] => {
    const neighbors: Cell[] = [];
    const { row, col } = cell;
    const rows = grid.length;
    const cols = grid[0].length;

    if (row > 0 && grid[row - 1][col].visited) neighbors.push(grid[row - 1][col]);
    if (row < rows - 1 && grid[row + 1][col].visited) neighbors.push(grid[row + 1][col]);
    if (col > 0 && grid[row][col - 1].visited) neighbors.push(grid[row][col - 1]);
    if (col < cols - 1 && grid[row][col + 1].visited) neighbors.push(grid[row][col + 1]);

    return neighbors;
};


const getAllNeighbors = (cell: Cell, grid: Cell[][]): Cell[] => {
    const neighbors: Cell[] = [];
    const { row, col } = cell;
    const rows = grid.length;
    const cols = grid[0].length;

    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < rows - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < cols - 1) neighbors.push(grid[row][col + 1]);
    
    return neighbors;
};

const removeWall = (a: Cell, b: Cell) => {
    const dRow = a.row - b.row;
    const dCol = a.col - b.col;

    if (dRow === 1) { // a is below b
        a.walls.top = false;
        b.walls.bottom = false;
    } else if (dRow === -1) { // a is above b
        a.walls.bottom = false;
        b.walls.top = false;
    }

    if (dCol === 1) { // a is to the right of b
        a.walls.left = false;
        b.walls.right = false;
    } else if (dCol === -1) { // a is to the left of b
        a.walls.right = false;
        b.walls.left = false;
    }
};
