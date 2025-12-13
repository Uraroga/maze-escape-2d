import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { Cell } from '../types';

interface MazeProps {
    maze: Cell[][];
    endPos: { row: number, col: number };
    lowDetail: boolean;
    gameState: 'playing' | 'won' | 'menu';
    onWin: () => void;
    isOverlayOpen: boolean;
    isMobile: boolean;
    inputRef: React.MutableRefObject<{
        movement: { x: number; y: number };
        look: { yaw: number; pitch: number };
        isLooking: boolean;
    }>;
}

// Geometry constants
const WALL_HEIGHT = 2.5;
const CELL_SIZE = 4;
const WALL_THICKNESS = 0.2;
const PLAYER_RADIUS = 0.4;
const PLAYER_SPEED = 6.0;
const RUN_SPEED = 10.0;

// --- Level Component: Renders the Maze ---
const Level: React.FC<{ maze: Cell[][], endPos: { row: number, col: number } }> = ({ maze, endPos }) => {
    const rows = maze.length;
    const cols = maze[0].length;
    
    // Memoize geometries for performance
    const floorGeometry = new THREE.PlaneGeometry(CELL_SIZE, CELL_SIZE);
    const wallGeometry = new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, WALL_THICKNESS);
    
    // Materials - Updated for High Visibility
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        color: '#94a3b8', 
        roughness: 0.8,
        metalness: 0.2
    });
    
    const wallMaterial = new THREE.MeshStandardMaterial({ 
        color: '#cccccc',
        roughness: 0.5,
        metalness: 0.1
    });

    const startMaterial = new THREE.MeshStandardMaterial({ color: '#10b981' });
    const endMaterial = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.5 });

    const meshes = [];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const cell = maze[r][c];
            const x = c * CELL_SIZE;
            const z = r * CELL_SIZE;

            // Floor
            let mat = floorMaterial;
            if (r === 0 && c === 0) mat = startMaterial;
            if (r === endPos.row && c === endPos.col) mat = endMaterial;

            meshes.push(
                <mesh 
                    key={`floor-${r}-${c}`} 
                    rotation={[-Math.PI / 2, 0, 0]} 
                    position={[x, 0, z]} 
                    geometry={floorGeometry}
                    material={mat}
                    receiveShadow
                />
            );

            // Walls
            if (cell.walls.top) {
                meshes.push(
                    <mesh 
                        key={`w-top-${r}-${c}`} 
                        position={[x, WALL_HEIGHT / 2, z - CELL_SIZE / 2]} 
                        geometry={wallGeometry}
                        material={wallMaterial}
                        castShadow
                        receiveShadow
                    />
                );
            }
            if (cell.walls.bottom) {
                 meshes.push(
                    <mesh 
                        key={`w-bot-${r}-${c}`} 
                        position={[x, WALL_HEIGHT / 2, z + CELL_SIZE / 2]} 
                        geometry={wallGeometry}
                        material={wallMaterial}
                        castShadow
                        receiveShadow
                    />
                );
            }
            if (cell.walls.left) {
                 meshes.push(
                    <mesh 
                        key={`w-left-${r}-${c}`} 
                        position={[x - CELL_SIZE / 2, WALL_HEIGHT / 2, z]} 
                        rotation={[0, Math.PI / 2, 0]}
                        geometry={wallGeometry}
                        material={wallMaterial}
                        castShadow
                        receiveShadow
                    />
                );
            }
            if (cell.walls.right) {
                 meshes.push(
                    <mesh 
                        key={`w-right-${r}-${c}`} 
                        position={[x + CELL_SIZE / 2, WALL_HEIGHT / 2, z]} 
                        rotation={[0, Math.PI / 2, 0]}
                        geometry={wallGeometry}
                        material={wallMaterial}
                        castShadow
                        receiveShadow
                    />
                );
            }
        }
    }

    return <group>{meshes}</group>;
};

// --- Player Component: Handles Physics & Movement ---
const Player: React.FC<{ 
    maze: Cell[][], 
    endPos: {row: number, col: number}, 
    onWin: () => void,
    isOverlayOpen: boolean,
    isMobile: boolean,
    inputRef: React.MutableRefObject<{ 
        movement: { x: number; y: number }; 
        look: { yaw: number; pitch: number }; 
        isLooking: boolean; 
    }>
}> = ({ maze, endPos, onWin, isOverlayOpen, isMobile, inputRef }) => {
    const { camera } = useThree();
    const [locked, setLocked] = useState(false);
    
    // Keyboard state
    const moveForward = useRef(false);
    const moveBackward = useRef(false);
    const moveLeft = useRef(false);
    const moveRight = useRef(false);
    const isRunning = useRef(false);

    // --- RESET STATE ON MOUNT ---
    useEffect(() => {
        // Force Start Position (0, 1.5, 0) and Rotation (0,0,0)
        // This ensures every time the game starts, the player is at the beginning.
        camera.position.set(0, 1.5, 0);
        camera.rotation.set(0, 0, 0);
        
        // Ensure inputs are clear
        inputRef.current.movement = { x: 0, y: 0 };
        inputRef.current.look = { yaw: 0, pitch: 0 };
        inputRef.current.isLooking = false;
        
    }, [camera, inputRef]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW': moveForward.current = true; break;
                case 'ArrowLeft':
                case 'KeyA': moveLeft.current = true; break;
                case 'ArrowDown':
                case 'KeyS': moveBackward.current = true; break;
                case 'ArrowRight':
                case 'KeyD': moveRight.current = true; break;
                case 'ShiftLeft': isRunning.current = true; break;
            }
        };
        const onKeyUp = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW': moveForward.current = false; break;
                case 'ArrowLeft':
                case 'KeyA': moveLeft.current = false; break;
                case 'ArrowDown':
                case 'KeyS': moveBackward.current = false; break;
                case 'ArrowRight':
                case 'KeyD': moveRight.current = false; break;
                case 'ShiftLeft': isRunning.current = false; break;
            }
        };
        
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    useEffect(() => {
        if (!isMobile && isOverlayOpen) {
            document.exitPointerLock();
            setLocked(false);
        }
    }, [isOverlayOpen, isMobile]);

    useFrame((state, delta) => {
        const isActive = isMobile || locked;
        if (!isActive || isOverlayOpen) return;

        const speed = (isRunning.current ? RUN_SPEED : PLAYER_SPEED) * delta;
        
        // --- 1. Rotation Logic (Mobile Only) ---
        if (isMobile) {
            const { yaw, pitch } = inputRef.current.look;
            
            // Apply Manual Rotation if input exists
            if (yaw !== 0 || pitch !== 0) {
                // Yaw (Y-axis)
                camera.rotation.y -= yaw; 
                
                // Pitch (X-axis)
                const newPitch = camera.rotation.x - pitch;
                // Limit to ~80 degrees (approx 1.4 radians) to prevent full vertical look
                const limit = 1.4; 
                camera.rotation.x = Math.max(-limit, Math.min(limit, newPitch));

                // Reset deltas
                inputRef.current.look.yaw = 0;
                inputRef.current.look.pitch = 0;
                
                camera.rotation.order = 'YXZ'; 
            }

            // Auto-Center Pitch if not touching
            if (!inputRef.current.isLooking && Math.abs(camera.rotation.x) > 0.01) {
                // Smoothly lerp back to 0
                camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, 0, delta * 5);
            }
        }

        // --- 2. Movement Calculation ---
        const kbFwd = Number(moveForward.current) - Number(moveBackward.current);
        const kbSide = Number(moveLeft.current) - Number(moveRight.current);

        const joyFwd = inputRef.current.movement.y;
        const joySide = inputRef.current.movement.x;

        const fwdInput = Math.max(-1, Math.min(1, kbFwd + joyFwd));
        const sideInput = Math.max(-1, Math.min(1, kbSide + joySide)); 

        if (Math.abs(fwdInput) < 0.01 && Math.abs(sideInput) < 0.01) return;

        const direction = new THREE.Vector3();
        
        // Adjusted logic for combining inputs correctly
        const combinedSide = (Number(moveLeft.current) - Number(moveRight.current)) - joySide; 
        
        direction
            .subVectors(
                new THREE.Vector3(0, 0, Number(moveForward.current) - Number(moveBackward.current) + joyFwd), 
                new THREE.Vector3(combinedSide, 0, 0)
            )
            .normalize()
            .multiplyScalar(speed)
            .applyEuler(camera.rotation);

        direction.y = 0;

        // --- 3. Collision Detection ---
        const oldPos = camera.position.clone();
        const newPos = oldPos.clone().add(direction);

        const checkCollision = (pos: THREE.Vector3) => {
            const r = Math.round(pos.z / CELL_SIZE);
            const c = Math.round(pos.x / CELL_SIZE);
            if (r < 0 || r >= maze.length || c < 0 || c >= maze[0].length) return true;
            const cell = maze[r][c];
            const localX = pos.x - c * CELL_SIZE;
            const localZ = pos.z - r * CELL_SIZE;
            const limit = (CELL_SIZE / 2) - PLAYER_RADIUS - (WALL_THICKNESS / 2);

            if (cell.walls.top && localZ < -limit) return true;
            if (cell.walls.bottom && localZ > limit) return true;
            if (cell.walls.left && localX < -limit) return true;
            if (cell.walls.right && localX > limit) return true;
            return false;
        };

        let proposedX = new THREE.Vector3(newPos.x, oldPos.y, oldPos.z);
        if (!checkCollision(proposedX)) camera.position.x = proposedX.x;
        
        let proposedZ = new THREE.Vector3(camera.position.x, oldPos.y, newPos.z);
        if (!checkCollision(proposedZ)) camera.position.z = proposedZ.z;

        // --- 4. Win Check ---
        const currentR = Math.round(camera.position.z / CELL_SIZE);
        const currentC = Math.round(camera.position.x / CELL_SIZE);
        if (currentR === endPos.row && currentC === endPos.col) {
            const dist = camera.position.distanceTo(new THREE.Vector3(endPos.col * CELL_SIZE, 1.5, endPos.row * CELL_SIZE));
            if (dist < 2.0) onWin();
        }
    });

    if (isMobile) return null;

    return (
        <PointerLockControls 
            onLock={() => setLocked(true)} 
            onUnlock={() => setLocked(false)}
            selector="#root"
        />
    );
};

const Maze: React.FC<MazeProps> = ({ maze, endPos, lowDetail, gameState, onWin, isOverlayOpen, isMobile, inputRef }) => {
    const [init, setInit] = useState(false);
    useEffect(() => { setInit(true); }, [maze]);
    if (!init) return null;

    return (
        <Canvas 
            shadows={!lowDetail} 
            camera={{ fov: 75, position: [0, 1.5, 0] }}
            dpr={[1, lowDetail ? 1 : 2]}
            style={{ width: '100%', height: '100%' }}
        >
            <color attach="background" args={['#334155']} />
            <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
            <ambientLight intensity={1.2} />
            <directionalLight 
                position={[10, 20, 10]} 
                intensity={1.5} 
                castShadow={!lowDetail}
                shadow-mapSize={[1024, 1024]} 
            />
            <Level maze={maze} endPos={endPos} />
            
            {gameState !== 'won' && (
                <Player 
                    maze={maze} 
                    endPos={endPos} 
                    onWin={onWin} 
                    isOverlayOpen={isOverlayOpen}
                    isMobile={isMobile}
                    inputRef={inputRef}
                />
            )}
            
            <pointLight position={[0, 2, 0]} color="#10b981" intensity={2} distance={5} />
            <pointLight position={[endPos.col * CELL_SIZE, 2, endPos.row * CELL_SIZE]} color="#ef4444" intensity={2} distance={8} />
        </Canvas>
    );
};

export default Maze;