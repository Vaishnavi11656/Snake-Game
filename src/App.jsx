import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Cpu, 
  User, 
  Trophy, 
  Settings, 
  Keyboard,
  Gamepad2,
  Zap,
  Info,
  Palette,
  UserCircle,
  X,
  Medal,
  Star
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SnakeEngine } from './game/SnakeEngine';
import { GameCanvas } from './game/GameCanvas';

const COLORS = [
  { name: 'Neon Green', value: '#00ff00' },
  { name: 'Cyber Blue', value: '#00d4ff' },
  { name: 'Pulse Red', value: '#ff0055' },
  { name: 'Electric Purple', value: '#bc00ff' },
  { name: 'Gold Rush', value: '#ffcc00' },
  { name: 'Ice White', value: '#ffffff' },
];

const INITIAL_LEADERBOARD = [
  { name: 'VIBE_MASTER', score: 1240, mode: 'AI' },
  { name: 'SNAKE_KING', score: 850, mode: 'HUMAN' },
  { name: 'NEON_RUNNER', score: 720, mode: 'AI' },
  { name: 'PIXEL_GOD', score: 540, mode: 'HUMAN' },
];

export default function App() {
  const [gameState, setGameState] = useState(null);
  const [leaderboard, setLeaderboard] = useState(INITIAL_LEADERBOARD);
  const engineRef = useRef(null);
  const requestRef = useRef(0);
  const [showSettings, setShowSettings] = useState(false);
  const [showAwards, setShowAwards] = useState(false);
  const lastStatusRef = useRef('IDLE');

  // Initialize Engine
  useEffect(() => {
    const engine = new SnakeEngine(20, (state) => {
      setGameState(state);
      
      // Handle Game Over for Leaderboard
      if (state.status === 'GAMEOVER' && lastStatusRef.current !== 'GAMEOVER') {
        updateLeaderboard(state.playerName, state.score, state.isAI ? 'AI' : 'HUMAN');
      }
      lastStatusRef.current = state.status;
      // Confetti on new high score
      if (state.score > 0 && state.score === state.highScore && state.status !== 'GAMEOVER') {
        if (state.score % 50 === 0) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: [state.snakeColor, '#ffffff']
          });
        }
      }
    });
    engineRef.current = engine;
    setGameState(engine.getState());

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      engineRef.current = null;
    };
  }, []);

  // Game Loop
  const animate = useCallback((time) => {
    if (engineRef.current) {
      engineRef.current.update(time);
    }
    requestRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!engineRef.current) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          engineRef.current?.setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          engineRef.current?.setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          engineRef.current?.setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          engineRef.current?.setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (gameState?.status === 'GAMEOVER') {
            engineRef.current?.reset();
            engineRef.current?.start();
          } else {
            engineRef.current?.pause();
          }
          break;
        case 'Enter':
          if (gameState?.status === 'IDLE') {
            engineRef.current?.start();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState?.status]);

  const updateProfile = (name) => {
    if (engineRef.current && name) {
      engineRef.current.state.playerName = name.toUpperCase().slice(0, 12);
      engineRef.current.notify();
    } else if (engineRef.current) {
      engineRef.current.state.playerName = '';
      engineRef.current.notify();
    }
  };

  const updateColor = (color) => {
    if (engineRef.current) {
      engineRef.current.state.snakeColor = color;
      engineRef.current.notify();
    }
  };

  const handleResize = useCallback((width, height) => {
    if (engineRef.current) {
      // Handle resize logic if needed
    }
  }, []);

  const updateLeaderboard = (name, score, mode) => {
    if (!name) return;
    setLeaderboard(prev => {
      const existingIndex = prev.findIndex(e => e.name === name);
      let newBoard = [...prev];
      
      if (existingIndex !== -1) {
        if (score > newBoard[existingIndex].score) {
          newBoard[existingIndex] = { ...newBoard[existingIndex], score, mode };
        }
      } else {
        newBoard.push({ name, score, mode });
      }
      
      return newBoard.sort((a, b) => b.score - a.score);
    });
  };

  const getRank = () => {
    if (!gameState || !gameState.playerName) return leaderboard.length + 1;
    const index = leaderboard.findIndex(e => e.name === gameState.playerName);
    return index === -1 ? leaderboard.length + 1 : index + 1;
  };

  if (!gameState) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans selection:bg-green-500/30">
      {/* Header */}
      <header className="h-16 border-b border-white/5 px-8 flex items-center justify-between bg-black/50 backdrop-blur-xl z-20">
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-500"
            style={{ 
              backgroundColor: gameState.snakeColor,
              boxShadow: `0 0 15px ${gameState.snakeColor}`
            }}
          >
            <Zap className="w-5 h-5 text-black fill-current" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight uppercase">SNAKE <span style={{ color: gameState.snakeColor }}>X</span></h1>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={() => setShowAwards(true)}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-full hover:bg-yellow-500/20 transition-all group"
          >
            <Medal className="w-4 h-4 text-yellow-500 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold uppercase tracking-widest text-yellow-500">Awards</span>
          </button>

          <div className="flex items-center gap-4 px-4 py-2 bg-white/5 rounded-full border border-white/5">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-mono font-bold">{gameState.highScore}</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4" style={{ color: gameState.snakeColor }} />
              <span className="text-sm font-mono font-bold">{gameState.score}</span>
            </div>
          </div>
          
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/60 hover:text-white"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 flex gap-8 max-w-[1400px] mx-auto w-full overflow-hidden">
        {/* Left Sidebar: Profile & Customization */}
        <div className="w-80 flex flex-col gap-6 shrink-0">
          {/* Player Profile */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Player Profile</h3>
              <UserCircle className="w-4 h-4 text-white/40" />
            </div>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-white/30 font-bold">Pilot Name</label>
                <input 
                  type="text" 
                  value={gameState.playerName}
                  onChange={(e) => updateProfile(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-white/30 transition-colors"
                  placeholder="ENTER NAME"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs text-white/40">Rank</span>
                <span className="text-xs font-bold text-yellow-500 uppercase tracking-widest">
                  #{getRank()} - {gameState.highScore > 1000 ? 'ELITE' : gameState.highScore > 500 ? 'PRO' : 'ROOKIE'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Customization */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Customization</h3>
              <Palette className="w-4 h-4 text-white/40" />
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {COLORS.map((color) => (
                <button 
                  key={color.value}
                  onClick={() => updateColor(color.value)}
                  className={`h-10 rounded-lg border-2 transition-all ${gameState.snakeColor === color.value ? 'border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-transparent hover:scale-105'}`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </motion.div>

          {/* Game Mode */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Game Mode</h3>
              <div className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 text-[10px] font-bold uppercase tracking-wider">Live</div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => engineRef.current?.setAI(false)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${!gameState.isAI ? 'border-transparent text-black shadow-[0_0_20px_rgba(0,255,0,0.3)]' : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'}`}
                style={{ backgroundColor: !gameState.isAI ? gameState.snakeColor : 'transparent' }}
              >
                <User className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-wider">Human</span>
              </button>
              <button 
                onClick={() => engineRef.current?.setAI(true)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${gameState.isAI ? 'border-transparent text-black shadow-[0_0_20px_rgba(0,255,0,0.3)]' : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'}`}
                style={{ backgroundColor: gameState.isAI ? gameState.snakeColor : 'transparent' }}
              >
                <Cpu className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-wider">AI Pilot</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Center: Game Board */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex-1 relative">
            <GameCanvas 
              gameState={gameState} 
              onResize={handleResize} 
            />
            
            {/* Start Overlay */}
            <AnimatePresence>
              {gameState.status === 'IDLE' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl"
                >
                  <div className="text-center space-y-8">
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="space-y-2"
                    >
                      <h2 className="text-5xl font-display font-black tracking-tighter italic uppercase text-white">READY TO STRIKE?</h2>
                      <p className="text-white/40 uppercase tracking-[0.3em] font-mono text-xs">Select your mode and start the engine</p>
                    </motion.div>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => engineRef.current?.start()}
                      className="group relative px-12 py-4 text-black font-display font-black text-xl rounded-full overflow-hidden transition-all duration-500"
                      style={{ 
                        backgroundColor: gameState.snakeColor,
                        boxShadow: `0 0 30px ${gameState.snakeColor}66`
                      }}
                    >
                      <span className="relative z-10 flex items-center gap-3">
                        <Play className="w-6 h-6 fill-current" />
                        START GAME
                      </span>
                      <motion.div 
                        className="absolute inset-0 bg-white/20"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.5 }}
                      />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => engineRef.current?.pause()}
                className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                title="Pause (Space)"
              >
                {gameState.status === 'PAUSED' ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
              <button 
                onClick={() => engineRef.current?.reset()}
                className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                title="Restart"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <Keyboard className="w-4 h-4 text-white/40" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">WASD / Arrows to Move</span>
              </div>
              <div className="w-px h-4 bg-white/10" />
              <div className="flex items-center gap-3">
                <div className="px-2 py-1 bg-white/10 rounded text-[10px] font-mono text-white/60">SPACE</div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Pause / Restart</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 leading-none">Status</div>
                <div className="text-sm font-mono font-bold" style={{ color: gameState.snakeColor }}>{gameState.status}</div>
              </div>
              <div 
                className={`w-3 h-3 rounded-full transition-all duration-500 ${gameState.status === 'PLAYING' ? 'animate-pulse' : 'bg-white/20'}`} 
                style={{ 
                  backgroundColor: gameState.status === 'PLAYING' ? gameState.snakeColor : 'rgba(255,255,255,0.2)',
                  boxShadow: gameState.status === 'PLAYING' ? `0 0 10px ${gameState.snakeColor}` : 'none'
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Leaderboard */}
        <div className="w-80 flex flex-col gap-6 shrink-0">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-6 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Hall of Fame</h3>
              <Trophy className="w-4 h-4 text-yellow-500" />
            </div>

            <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {leaderboard.map((entry, i) => (
                <motion.div 
                  layout
                  key={entry.name} 
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${entry.name === gameState.playerName ? 'bg-white/10' : 'bg-white/5 border-transparent'}`}
                  style={{ borderColor: entry.name === gameState.playerName ? `${gameState.snakeColor}33` : 'transparent' }}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-mono font-bold ${i === 0 ? 'text-yellow-500' : 'text-white/20'}`}>0{i + 1}</span>
                    <div>
                      <div className={`text-xs font-bold ${entry.name === gameState.playerName ? '' : 'text-white'}`} style={{ color: entry.name === gameState.playerName ? gameState.snakeColor : 'white' }}>{entry.name}</div>
                      <div className="text-[8px] uppercase tracking-tighter text-white/40">{entry.mode} MODE</div>
                    </div>
                  </div>
                  <div className="text-sm font-mono font-bold">{entry.score}</div>
                </motion.div>
              ))}
            </div>

            <div className="mt-auto pt-6 border-t border-white/5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white/20">
                <span>Dynamic Ranking</span>
                <span>v2.0.0</span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 w-full max-w-md relative"
            >
              <button 
                onClick={() => setShowSettings(false)}
                className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-3">
                <Settings className="w-6 h-6 text-white/60" />
                GAME SETTINGS
              </h2>

              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Visual Theme</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {COLORS.map((color) => (
                      <button 
                        key={color.value}
                        onClick={() => updateColor(color.value)}
                        className={`h-12 rounded-xl border-2 transition-all flex items-center justify-center ${gameState.snakeColor === color.value ? 'border-white scale-105' : 'border-transparent hover:bg-white/5'}`}
                        style={{ backgroundColor: `${color.value}22` }}
                      >
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color.value }} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Grid Density</h3>
                  <div className="flex gap-2">
                    {[15, 20, 25, 30].map(size => (
                      <button 
                        key={size}
                        onClick={() => {
                          if (engineRef.current) {
                            engineRef.current.state.gridSize = size;
                            engineRef.current.reset();
                          }
                        }}
                        className={`flex-1 py-3 rounded-xl border transition-all text-xs font-mono font-bold ${gameState.gridSize === size ? 'bg-white text-black border-white' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'}`}
                      >
                        {size}x{size}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => setShowSettings(false)}
                  className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-white/90 transition-colors"
                >
                  SAVE & CLOSE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Awards Popup */}
      <AnimatePresence>
        {showAwards && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#0a0a0a] border border-yellow-500/20 rounded-3xl p-8 w-full max-w-md relative text-center"
            >
              <button 
                onClick={() => setShowAwards(false)}
                className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(234,179,8,0.2)]">
                <Medal className="w-10 h-10 text-yellow-500" />
              </div>

              <h2 className="text-3xl font-display font-black mb-2 italic uppercase">PILOT ACHIEVEMENTS</h2>
              <p className="text-white/40 text-sm mb-8 uppercase tracking-widest">Performance Summary for {gameState.playerName}</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1">Highest Score</div>
                  <div className="text-2xl font-mono font-bold text-yellow-500">{gameState.highScore}</div>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1">Global Rank</div>
                  <div className="text-2xl font-mono font-bold text-white">#{getRank()}</div>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                  <Star className="w-4 h-4 text-green-500 fill-current" />
                  <span className="text-xs font-bold text-green-500 uppercase tracking-wider">
                    {gameState.highScore > 1000 ? 'ELITE PILOT UNLOCKED' : 'KEEP PUSHING FOR ELITE'}
                  </span>
                </div>
              </div>

              <button 
                onClick={() => setShowAwards(false)}
                className="w-full py-4 bg-yellow-500 text-black font-bold rounded-xl hover:bg-yellow-400 transition-colors"
              >
                CLOSE AWARDS
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="h-10 border-t border-white/5 px-8 flex items-center justify-between bg-black/50 backdrop-blur-xl text-[10px] font-mono text-white/20 uppercase tracking-[0.2em]">
        <div>System Status: Nominal</div>
        <div className="flex gap-6">
          <span>Latency: 2ms</span>
          <span>FPS: 60</span>
          <span>Build: v2.0.0-STABLE</span>
        </div>
      </footer>
    </div>
  );
}
