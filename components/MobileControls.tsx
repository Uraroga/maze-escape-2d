import React, { useState, useRef, useEffect } from 'react';

interface MobileControlsProps {
    inputRef: React.MutableRefObject<{
        movement: { x: number; y: number };
        look: { yaw: number; pitch: number };
        isLooking: boolean;
    }>;
}

const MobileControls: React.FC<MobileControlsProps> = ({ inputRef }) => {
    // --- JOYSTICK LOGIC ---
    const joystickRef = useRef<HTMLDivElement>(null);
    const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const touchIdRef = useRef<number | null>(null);
    
    const maxRadius = 50; // Max distance of joystick knob

    const handleJoystickStart = (e: React.TouchEvent) => {
        // Prevent default to stop scrolling/zooming
        // e.preventDefault(); // Note: React synthetic events can't always preventDefault safely, better done in CSS touch-action
        const touch = e.changedTouches[0];
        touchIdRef.current = touch.identifier;
        setIsDragging(true);
        updateJoystick(touch.clientX, touch.clientY);
    };

    const handleJoystickMove = (e: React.TouchEvent) => {
        if (!isDragging) return;
        const touch = (Array.from(e.changedTouches) as React.Touch[]).find(t => t.identifier === touchIdRef.current);
        if (touch) {
            updateJoystick(touch.clientX, touch.clientY);
        }
    };

    const handleJoystickEnd = (e: React.TouchEvent) => {
        const touch = (Array.from(e.changedTouches) as React.Touch[]).find(t => t.identifier === touchIdRef.current);
        if (touch) {
            setIsDragging(false);
            setJoystickPos({ x: 0, y: 0 });
            touchIdRef.current = null;
            // Reset input ref
            inputRef.current.movement = { x: 0, y: 0 };
        }
    };

    const updateJoystick = (clientX: number, clientY: number) => {
        if (!joystickRef.current) return;
        const rect = joystickRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        let dx = clientX - centerX;
        let dy = clientY - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Clamp to radius
        if (distance > maxRadius) {
            const angle = Math.atan2(dy, dx);
            dx = Math.cos(angle) * maxRadius;
            dy = Math.sin(angle) * maxRadius;
        }

        setJoystickPos({ x: dx, y: dy });

        // Normalize output -1 to 1
        // Inverting Y because screen Y down is positive, but 3D forward is usually negative Z
        // However, for consistency with standard WASD mapping:
        // Forward (Up on screen) should be +1 for logic, mapped to -Z in 3D
        inputRef.current.movement = {
            x: dx / maxRadius, // Right is +, Left is -
            y: -(dy / maxRadius) // Up is +, Down is -
        };
    };

    // --- LOOK PAD LOGIC ---
    const lastLookTouch = useRef<{ x: number, y: number } | null>(null);
    const lookTouchIdRef = useRef<number | null>(null);
    const sensitivity = 0.005;

    const handleLookStart = (e: React.TouchEvent) => {
        const touch = e.changedTouches[0];
        lookTouchIdRef.current = touch.identifier;
        lastLookTouch.current = { x: touch.clientX, y: touch.clientY };
        inputRef.current.isLooking = true;
    };

    const handleLookMove = (e: React.TouchEvent) => {
        const touch = (Array.from(e.changedTouches) as React.Touch[]).find(t => t.identifier === lookTouchIdRef.current);
        if (touch && lastLookTouch.current) {
            const dx = touch.clientX - lastLookTouch.current.x;
            const dy = touch.clientY - lastLookTouch.current.y;

            // Update ref deltas (will be consumed and reset by the game loop)
            inputRef.current.look.yaw -= dx * sensitivity;
            inputRef.current.look.pitch -= dy * sensitivity;

            lastLookTouch.current = { x: touch.clientX, y: touch.clientY };
        }
    };

    const handleLookEnd = () => {
        lookTouchIdRef.current = null;
        lastLookTouch.current = null;
        inputRef.current.isLooking = false;
    };

    return (
        <div className="absolute inset-0 z-50 pointer-events-none select-none touch-none">
            {/* Left Zone: Joystick */}
            <div className="absolute bottom-8 left-8 w-40 h-40 pointer-events-auto flex items-center justify-center">
                {/* Joystick Base */}
                <div 
                    ref={joystickRef}
                    className="w-32 h-32 bg-slate-500/30 rounded-full border-2 border-slate-400/50 backdrop-blur-sm relative"
                    onTouchStart={handleJoystickStart}
                    onTouchMove={handleJoystickMove}
                    onTouchEnd={handleJoystickEnd}
                >
                    {/* Joystick Knob */}
                    <div 
                        className="w-12 h-12 bg-cyan-400/80 rounded-full shadow-lg absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out"
                        style={{
                            transform: `translate(calc(-50% + ${joystickPos.x}px), calc(-50% + ${joystickPos.y}px))`
                        }}
                    />
                </div>
            </div>

            {/* Right Zone: Look Pad */}
            <div 
                className="absolute top-0 right-0 w-1/2 h-full pointer-events-auto"
                onTouchStart={handleLookStart}
                onTouchMove={handleLookMove}
                onTouchEnd={handleLookEnd}
            />
            
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-slate-500 text-xs opacity-50">
                Left: Move • Right: Look
            </div>
        </div>
    );
};

export default MobileControls;