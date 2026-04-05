import { AStar } from './AStar';

export class SnakeEngine {
  constructor(gridSize, onStateChange) {
    this.state = {
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
      food: { x: 5, y: 5 },
      direction: { x: 0, y: -1 },
      score: 0,
      highScore: 0,
      status: 'IDLE',
      isAI: false,
      gridSize,
      speed: 1,
      snakeColor: '#00ff00',
      playerName: 'CYBER_PILOT',
    };
    this.astar = new AStar(gridSize, gridSize);
    this.onStateChange = onStateChange;
    this.lastUpdate = 0;
    this.updateInterval = 100; // ms per move
    this.reset();
  }

  reset() {
    this.astar = new AStar(this.state.gridSize, this.state.gridSize);
    const mid = Math.floor(this.state.gridSize / 2);
    this.state = {
      ...this.state,
      snake: [
        { x: mid, y: mid },
        { x: mid, y: mid + 1 },
        { x: mid, y: mid + 2 },
      ],
      direction: { x: 0, y: -1 },
      score: 0,
      status: 'IDLE',
    };
    this.spawnFood();
    this.notify();
  }

  start() {
    this.state.status = 'PLAYING';
    this.notify();
  }

  pause() {
    if (this.state.status === 'PLAYING') {
      this.state.status = 'PAUSED';
    } else if (this.state.status === 'PAUSED') {
      this.state.status = 'PLAYING';
    }
    this.notify();
  }

  setAI(enabled) {
    this.state.isAI = enabled;
    this.notify();
  }

  setDirection(dir) {
    if (this.state.isAI || this.state.status !== 'PLAYING') return;
    
    // Prevent 180 degree turns
    const head = this.state.snake[0];
    const neck = this.state.snake[1];
    const nextX = head.x + dir.x;
    const nextY = head.y + dir.y;

    if (nextX === neck.x && nextY === neck.y) return;
    
    this.state.direction = dir;
  }

  update(timestamp) {
    if (this.state.status !== 'PLAYING') return;

    const elapsed = timestamp - this.lastUpdate;
    const currentInterval = Math.max(50, this.updateInterval - (this.state.score * 2));

    if (elapsed > currentInterval) {
      this.lastUpdate = timestamp;
      this.move();
    }
  }

  move() {
    if (!this.state.snake || this.state.snake.length === 0) return;
    
    if (this.state.isAI) {
      this.aiDecision();
    }

    const head = this.state.snake[0];
    if (!head || !this.state.direction) return;

    const newHead = {
      x: head.x + this.state.direction.x,
      y: head.y + this.state.direction.y,
    };

    // Collision check
    if (this.isCollision(newHead)) {
      this.gameOver();
      return;
    }

    const newSnake = [newHead, ...this.state.snake];

    // Food check
    if (newHead.x === this.state.food.x && newHead.y === this.state.food.y) {
      this.state.score += 10;
      if (this.state.score > this.state.highScore) {
        this.state.highScore = this.state.score;
      }
      this.spawnFood();
    } else {
      newSnake.pop();
    }

    this.state.snake = newSnake;
    this.notify();
  }

  aiDecision() {
    if (!this.state.snake || this.state.snake.length === 0 || !this.state.food) return;
    
    const head = this.state.snake[0];
    const obstacles = this.state.snake.slice(0, -1); // Exclude tail as it will move
    
    // Try to find path to food
    let path = this.astar.findPath(head, this.state.food, obstacles);

    if (path && path.length > 0) {
      const next = path[0];
      this.state.direction = {
        x: next.x - head.x,
        y: next.y - head.y,
      };
    } else {
      // Survival mode: find any safe move
      const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
      for (const dir of dirs) {
        const next = { x: head.x + dir.x, y: head.y + dir.y };
        if (!this.isCollision(next)) {
          this.state.direction = dir;
          break;
        }
      }
    }
  }

  isCollision(p) {
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return true;
    
    // Wall collision
    if (p.x < 0 || p.x >= this.state.gridSize || p.y < 0 || p.y >= this.state.gridSize) {
      return true;
    }

    // Self collision
    if (!this.state.snake) return false;
    return this.state.snake.some((segment, index) => {
      // Ignore tail if it's moving
      if (index === this.state.snake.length - 1) return false;
      return segment.x === p.x && segment.y === p.y;
    });
  }

  spawnFood() {
    const maxAttempts = 100;
    let attempts = 0;
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * this.state.gridSize),
        y: Math.floor(Math.random() * this.state.gridSize),
      };
      attempts++;
    } while (attempts < maxAttempts && this.state.snake.some(s => s.x === newFood.x && s.y === newFood.y));
    
    if (attempts >= maxAttempts) {
      // If we couldn't find a random spot, find the first empty spot
      for (let x = 0; x < this.state.gridSize; x++) {
        for (let y = 0; y < this.state.gridSize; y++) {
          if (!this.state.snake.some(s => s.x === x && s.y === y)) {
            newFood = { x, y };
            break;
          }
        }
        if (newFood) break;
      }
    }

    this.state.food = newFood || { x: 0, y: 0 };
  }

  gameOver() {
    this.state.status = 'GAMEOVER';
    this.notify();
  }

  notify() {
    this.onStateChange({ ...this.state });
  }

  getState() {
    return this.state;
  }
}
