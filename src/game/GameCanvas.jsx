import React, { useEffect, useRef } from 'react';

export const GameCanvas = ({ gameState, onResize }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const size = Math.min(clientWidth, clientHeight);
        canvasRef.current.width = size;
        canvasRef.current.height = size;
        onResize(size, size);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, [onResize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { snake, food, gridSize, status } = gameState;
    if (!snake || !food || !gridSize) return;
    
    const cellSize = canvas.width / gridSize;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Food
    const foodX = food.x * cellSize + cellSize / 2;
    const foodY = food.y * cellSize + cellSize / 2;
    const pulse = Math.sin(Date.now() / 200) * 2;
    
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff4e00';
    ctx.fillStyle = '#ff4e00';
    ctx.beginPath();
    ctx.arc(foodX, foodY, (cellSize / 3) + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      const padding = 2;

      ctx.shadowBlur = isHead ? 20 : 10;
      ctx.shadowColor = gameState.snakeColor;
      ctx.fillStyle = isHead ? gameState.snakeColor : `${gameState.snakeColor}CC`; 
      
      // Rounded rectangle for segments
      const r = isHead ? 6 : 4;
      drawRoundedRect(ctx, x + padding, y + padding, cellSize - padding * 2, cellSize - padding * 2, r);
      ctx.fill();

      // Eyes for the head
      if (isHead) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        const eyeSize = cellSize / 6;
        const eyeOffset = cellSize / 4;
        
        ctx.beginPath();
        ctx.arc(x + cellSize / 2 - eyeOffset, y + cellSize / 2 - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.arc(x + cellSize / 2 + eyeOffset, y + cellSize / 2 - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Game Over Overlay
    if (status === 'GAMEOVER') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ff0000';
      ctx.fillStyle = '#ff0000';
      ctx.font = 'bold 48px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
      
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff';
      ctx.font = '20px "Inter", sans-serif';
      ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 50);
    }

    if (status === 'PAUSED') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 48px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }

  }, [gameState]);

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center bg-[#0a0a0a] rounded-xl overflow-hidden border border-white/10 shadow-2xl relative">
      <canvas ref={canvasRef} className="max-w-full max-h-full" />
      
      {/* HUD Overlay */}
      <div className="absolute top-4 left-4 flex flex-col gap-1 pointer-events-none">
        <div className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Score</div>
        <div className="text-2xl font-bold text-white font-mono leading-none">{gameState.score}</div>
      </div>
      
      <div className="absolute top-4 right-4 flex flex-col items-end gap-1 pointer-events-none">
        <div className="text-[10px] uppercase tracking-widest text-white/40 font-mono">High Score</div>
        <div className="text-2xl font-bold text-white/60 font-mono leading-none">{gameState.highScore}</div>
      </div>

      {gameState.isAI && (
        <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest text-green-500 font-bold">AI Active</span>
        </div>
      )}
    </div>
  );
};

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
