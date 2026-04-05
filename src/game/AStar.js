/**
 * A* Pathfinding for Snake
 * Finds the shortest path from head to food while avoiding body.
 */

class Node {
  constructor(pos, parent, g, h) {
    this.pos = pos;
    this.parent = parent;
    this.g = g;
    this.h = h;
    this.f = g + h;
  }
}

export class AStar {
  constructor(width, height) {
    this.gridWidth = width;
    this.gridHeight = height;
  }

  findPath(start, target, obstacles) {
    const obstacleSet = new Set(obstacles.map(p => `${p.x},${p.y}`));
    const openSet = [];
    const closedSet = new Set();

    const startNode = new Node(start, null, 0, this.heuristic(start, target));
    openSet.push(startNode);

    while (openSet.length > 0) {
      // Get node with lowest fScore
      let currentIndex = 0;
      for (let i = 1; i < openSet.length; i++) {
        if (openSet[i].f < openSet[currentIndex].f) {
          currentIndex = i;
        }
      }

      const current = openSet[currentIndex];

      // Found target
      if (current.pos.x === target.x && current.pos.y === target.y) {
        return this.reconstructPath(current);
      }

      openSet.splice(currentIndex, 1);
      closedSet.add(`${current.pos.x},${current.pos.y}`);

      const neighbors = this.getNeighbors(current.pos);
      for (const neighborPos of neighbors) {
        const key = `${neighborPos.x},${neighborPos.y}`;
        if (closedSet.has(key) || obstacleSet.has(key)) continue;

        const gScore = current.g + 1;
        let neighborNode = openSet.find(n => n.pos.x === neighborPos.x && n.pos.y === neighborPos.y);

        if (!neighborNode) {
          neighborNode = new Node(neighborPos, current, gScore, this.heuristic(neighborPos, target));
          openSet.push(neighborNode);
        } else if (gScore < neighborNode.g) {
          neighborNode.parent = current;
          neighborNode.g = gScore;
          neighborNode.f = gScore + neighborNode.h;
        }
      }
    }

    return null; // No path found
  }

  heuristic(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  getNeighbors(p) {
    const neighbors = [];
    const dirs = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 }
    ];

    for (const dir of dirs) {
      const nx = p.x + dir.x;
      const ny = p.y + dir.y;

      if (nx >= 0 && nx < this.gridWidth && ny >= 0 && ny < this.gridHeight) {
        neighbors.push({ x: nx, y: ny });
      }
    }

    return neighbors;
  }

  reconstructPath(node) {
    const path = [];
    let current = node;
    while (current.parent) {
      path.push(current.pos);
      current = current.parent;
    }
    return path.reverse();
  }
}
