import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameStatus, Player, Obstacle, Collectible, GameState } from '../types';
import {
  GRAVITY,
  JUMP_FORCE,
  TERMINAL_VELOCITY,
  OBSTACLE_SPEED_BASE,
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_SIZE,
  OBSTACLE_WIDTH,
  COLLECTIBLE_SIZE
} from '../constants';
import { PaperPlaneIcon, ScribbleIcon, StarIcon, CloudDoodle } from './Icons';
import GameOverlay from './GameOverlay';

const SketchGame: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>({
    status: GameStatus.MENU,
    score: 0,
    highScore: 0,
    gameSpeed: OBSTACLE_SPEED_BASE,
  });

  // Entities State
  const [player, setPlayer] = useState<Player>({
    x: 100,
    y: GAME_HEIGHT / 2,
    width: PLAYER_SIZE.width,
    height: PLAYER_SIZE.height,
    velocity: 0,
    rotation: 0,
  });

  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [collectibles, setCollectibles] = useState<Collectible[]>([]);
  const [clouds, setClouds] = useState<{x: number, y: number, scale: number, id: number}[]>([]);

  // Refs for loop
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>();
  const obstacleTimerRef = useRef<number>(0);
  const collectibleTimerRef = useRef<number>(0);

  // Initialize/Reset Game
  const resetGame = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      status: GameStatus.PLAYING,
      score: 0,
      gameSpeed: OBSTACLE_SPEED_BASE
    }));
    setPlayer({
      x: 100,
      y: GAME_HEIGHT / 2,
      width: PLAYER_SIZE.width,
      height: PLAYER_SIZE.height,
      velocity: 0,
      rotation: 0,
    });
    setObstacles([]);
    setCollectibles([]);
    
    // Seed initial clouds
    const initialClouds = Array.from({ length: 5 }).map((_, i) => ({
      id: i,
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * (GAME_HEIGHT - 100),
      scale: 0.5 + Math.random() * 0.5
    }));
    setClouds(initialClouds);

    lastTimeRef.current = performance.now();
  }, []);

  // Input Handling
  const jump = useCallback(() => {
    if (gameState.status !== GameStatus.PLAYING) return;
    setPlayer(prev => ({
      ...prev,
      velocity: JUMP_FORCE,
      rotation: -25
    }));
  }, [gameState.status]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault(); // Prevent scrolling
        if (gameState.status === GameStatus.MENU || gameState.status === GameStatus.GAME_OVER) {
          resetGame();
        } else {
          jump();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.status, jump, resetGame]);

  // Main Game Loop
  const animate = useCallback((time: number) => {
    if (gameState.status !== GameStatus.PLAYING) return;

    if (lastTimeRef.current === undefined) {
      lastTimeRef.current = time;
    }
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    // Physics Update
    setPlayer(prev => {
      let newY = prev.y + prev.velocity;
      let newVel = prev.velocity + GRAVITY;
      
      // Cap terminal velocity
      if (newVel > TERMINAL_VELOCITY) newVel = TERMINAL_VELOCITY;

      // Rotation physics (tilt down when falling, up when jumping)
      let newRot = prev.rotation + 2; 
      if (newRot > 30) newRot = 30;

      // Floor/Ceiling collision
      if (newY > GAME_HEIGHT - prev.height || newY < 0) {
        setGameState(gs => ({ ...gs, status: GameStatus.GAME_OVER }));
        return prev;
      }

      return { ...prev, y: newY, velocity: newVel, rotation: newRot };
    });

    // Move Obstacles & Collectibles
    const moveSpeed = gameState.gameSpeed;
    
    setObstacles(prev => {
      return prev
        .map(obs => ({ ...obs, x: obs.x - moveSpeed }))
        .filter(obs => obs.x + obs.width > -100);
    });

    setCollectibles(prev => {
      return prev
        .map(c => ({ ...c, x: c.x - moveSpeed }))
        .filter(c => c.x + c.width > -100);
    });
    
    setClouds(prev => {
      return prev.map(c => {
        let newX = c.x - (moveSpeed * 0.2); // Parallax effect
        if (newX < -200) newX = GAME_WIDTH + 50;
        return { ...c, x: newX };
      });
    });

    // Spawning Logic
    obstacleTimerRef.current += deltaTime;
    if (obstacleTimerRef.current > 1500) {
      obstacleTimerRef.current = 0;
      const height = 100 + Math.random() * 200;
      const isTop = Math.random() > 0.5;
      const type = isTop ? 'scribble_top' : 'scribble_bottom';
      
      setObstacles(prev => [
        ...prev,
        {
          id: Date.now(),
          x: GAME_WIDTH,
          y: isTop ? 0 : GAME_HEIGHT - height,
          width: OBSTACLE_WIDTH + (Math.random() * 30),
          height: height,
          type: type
        }
      ]);
    }

    collectibleTimerRef.current += deltaTime;
    if (collectibleTimerRef.current > 1200) {
      collectibleTimerRef.current = 0;
      if (Math.random() > 0.4) {
        setCollectibles(prev => [
          ...prev,
          {
            id: Date.now(),
            x: GAME_WIDTH,
            y: 100 + Math.random() * (GAME_HEIGHT - 200),
            width: COLLECTIBLE_SIZE,
            height: COLLECTIBLE_SIZE,
            collected: false
          }
        ]);
      }
    }

    // Collision Detection
    setPlayer(currPlayer => {
      // Check Obstacles
      // Use a functional update inside the loop to avoid stale closure on obstacles/collectibles
      // Actually, we need access to the current obstacles state inside this animation frame.
      // The cleanest way in React RAF loop is often mutable refs, but we'll use the setter callbacks.
      return currPlayer;
    });
    
    // We do collision checks separately to access latest state of everything
    // Note: In a production game engine, we'd separate update logic from render logic more strictly.
    // Here we rely on the closure values updated via the loop.
    
    requestRef.current = requestAnimationFrame(animate);
  }, [gameState.status, gameState.gameSpeed]);

  // Separate collision effect to handle state dependencies cleaner
  useEffect(() => {
    if (gameState.status !== GameStatus.PLAYING) return;

    const checkCollisions = () => {
      const pRect = { l: player.x + 5, r: player.x + player.width - 5, t: player.y + 5, b: player.y + player.height - 5 };

      // Obstacles
      for (const obs of obstacles) {
        const oRect = { l: obs.x + 5, r: obs.x + obs.width - 5, t: obs.y + 5, b: obs.y + obs.height - 5 };
        
        if (pRect.l < oRect.r && pRect.r > oRect.l && pRect.t < oRect.b && pRect.b > oRect.t) {
          setGameState(gs => ({ ...gs, status: GameStatus.GAME_OVER }));
        }
      }

      // Collectibles
      setCollectibles(prev => {
        const newCollectibles = [...prev];
        let scoreAdd = 0;
        
        newCollectibles.forEach(c => {
          if (c.collected) return;
          const cRect = { l: c.x, r: c.x + c.width, t: c.y, b: c.y + c.height };
          
          if (pRect.l < cRect.r && pRect.r > cRect.l && pRect.t < cRect.b && pRect.b > cRect.t) {
            c.collected = true;
            scoreAdd += 10;
          }
        });

        if (scoreAdd > 0) {
          setGameState(gs => {
             const newScore = gs.score + scoreAdd;
             return {
               ...gs,
               score: newScore,
               highScore: Math.max(gs.highScore, newScore),
               gameSpeed: OBSTACLE_SPEED_BASE + (newScore / 500) // Increase difficulty
             };
          });
        }
        
        return newCollectibles;
      });
    };

    checkCollisions();
  }, [player, obstacles, gameState.status]);


  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);


  // Rendering
  return (
    <div 
      className="relative w-full aspect-[4/3] bg-[#fdfbf7] overflow-hidden select-none cursor-pointer group"
      onClick={() => {
        if (gameState.status === GameStatus.MENU || gameState.status === GameStatus.GAME_OVER) {
          resetGame();
        } else {
          jump();
        }
      }}
    >
      {/* Background Grid - CSS Pattern */}
      <div className="absolute inset-0 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)', 
             backgroundSize: '20px 20px',
             opacity: 0.5 
           }} 
      />
      {/* Red margin line typical of notebook paper */}
      <div className="absolute top-0 bottom-0 left-12 w-0.5 bg-red-200 opacity-60"></div>

      {/* Clouds (Background Layer) */}
      {clouds.map(cloud => (
        <div 
          key={cloud.id}
          className="absolute text-slate-200 transition-none"
          style={{ 
            left: cloud.x, 
            top: cloud.y, 
            transform: `scale(${cloud.scale})`,
          }}
        >
          <CloudDoodle width={120} height={80} />
        </div>
      ))}

      {/* Game World Container */}
      <div className="relative w-full h-full">
        
        {/* Obstacles */}
        {obstacles.map(obs => (
          <div
            key={obs.id}
            className="absolute transition-none"
            style={{
              left: obs.x,
              top: obs.y,
              width: obs.width,
              height: obs.height,
            }}
          >
            <ScribbleIcon width={obs.width} height={obs.height} color="#ef4444" type={obs.type} />
          </div>
        ))}

        {/* Collectibles */}
        {collectibles.map(col => (
          !col.collected && (
            <div
              key={col.id}
              className="absolute transition-none animate-pulse"
              style={{
                left: col.x,
                top: col.y,
                width: col.width,
                height: col.height,
              }}
            >
              <StarIcon size={col.width} />
            </div>
          )
        ))}

        {/* Player */}
        <div
          className="absolute transition-none z-10"
          style={{
            left: player.x,
            top: player.y,
            width: player.width,
            height: player.height,
            transform: `rotate(${player.rotation}deg)`,
            transformOrigin: 'center center'
          }}
        >
          <PaperPlaneIcon width={player.width} height={player.height} />
        </div>
      </div>

      {/* HUD & Overlays */}
      <div className="absolute top-4 right-6 font-display text-2xl text-slate-700 z-20">
        Score: {gameState.score}
      </div>
      
      <GameOverlay status={gameState.status} score={gameState.score} highScore={gameState.highScore} onStart={resetGame} />
    </div>
  );
};

export default SketchGame;