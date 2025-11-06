
export interface Cell {
    row: number;
    col: number;
    walls: {
        top: boolean;
        right: boolean;
        bottom: boolean;
        left: boolean;
    };
    visited: boolean;
}

export type Algorithm = 'dfs' | 'prim';

export type Direction = 'up' | 'down' | 'left' | 'right';
