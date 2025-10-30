
let graph = [];
let nodePositions = [];
let nodeCount = 10;
let sourceNode = 0;
let targetNode = 0;
let isRunning = false;

class MinHeap {
    constructor() {
        this.heap = [];
    }

    insert(node, dist) {
        this.heap.push({node, dist});
        this.bubbleUp(this.heap.length - 1);
    }

    bubbleUp(idx) {
        while (idx > 0) {
            const parentIdx = Math.floor((idx - 1) / 2);
            if (this.heap[idx].dist >= this.heap[parentIdx].dist) break;
            [this.heap[idx], this.heap[parentIdx]] = [this.heap[parentIdx], this.heap[idx]];
            idx = parentIdx;
        }
    }

    extractMin() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();
        
        const min = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown(0);
        return min;
    }

    bubbleDown(idx) {
        while (true) {
            let smallest = idx;
            const left = 2 * idx + 1;
            const right = 2 * idx + 2;

            if (left < this.heap.length && this.heap[left].dist < this.heap[smallest].dist) {
                smallest = left;
            }
            if (right < this.heap.length && this.heap[right].dist < this.heap[smallest].dist) {
                smallest = right;
            }
            if (smallest === idx) break;

            [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
            idx = smallest;
        }
    }

    isEmpty() {
        return this.heap.length === 0;
    }
}

function generateGraph() {
    nodeCount = parseInt(document.getElementById('nodes').value);
    const density = document.getElementById('density').value;
    
    graph = Array(nodeCount).fill(null).map(() => []);
    nodePositions = [];

    const centerX = 300;
    const centerY = 200;
    const radius = 150;

    for (let i = 0; i < nodeCount; i++) {
        const angle = (i / nodeCount) * 2 * Math.PI;
        nodePositions.push({
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        });
    }

    let edgeProbability;
    switch(density) {
        case 'sparse': edgeProbability = 0.2; break;
        case 'medium': edgeProbability = 0.35; break;
        case 'dense': edgeProbability = 0.5; break;
    }

    for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
            if (Math.random() < edgeProbability) {
                const weight = Math.floor(Math.random() * 20) + 1;
                graph[i].push({node: j, weight});
                graph[j].push({node: i, weight});
            }
        }
    }

    for (let i = 0; i < nodeCount; i++) {
        if (graph[i].length === 0) {
            const neighbor = (i + 1) % nodeCount;
            const weight = Math.floor(Math.random() * 20) + 1;
            graph[i].push({node: neighbor, weight});
            graph[neighbor].push({node: i, weight});
        }
    }

    sourceNode = 0;
    targetNode = nodeCount - 1;

    resetVisualization();
    drawGraph('arrayCanvas');
    drawGraph('heapCanvas');
}

function drawGraph(canvasId, state = {}) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    
    const container = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    
    ctx.scale(dpr, dpr);
    
    ctx.clearRect(0, 0, width, height);

    const {visited = new Set(), current = -1, visiting = new Set(), path = new Set()} = state;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;
    
    const scaledPositions = nodePositions.map((pos, i) => {
        const angle = (i / nodeCount) * 2 * Math.PI;
        return {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });

    for (let i = 0; i < nodeCount; i++) {
        for (const edge of graph[i]) {
            if (i < edge.node) {
                const x1 = scaledPositions[i].x;
                const y1 = scaledPositions[i].y;
                const x2 = scaledPositions[edge.node].x;
                const y2 = scaledPositions[edge.node].y;

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                
                if (path.has(`${i}-${edge.node}`) || path.has(`${edge.node}-${i}`)) {
                    ctx.strokeStyle = '#e74c3c';
                    ctx.lineWidth = 4;
                } else {
                    ctx.strokeStyle = '#bdc3c7';
                    ctx.lineWidth = 2;
                }
                ctx.stroke();

                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;
                ctx.fillStyle = '#0a0e27';
                ctx.fillRect(midX - 12, midY - 10, 24, 20);
                ctx.fillStyle = '#00ffff';
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(edge.weight, midX, midY);
            }
        }
    }

    for (let i = 0; i < nodeCount; i++) {
        const x = scaledPositions[i].x;
        const y = scaledPositions[i].y;

        ctx.beginPath();
        ctx.arc(x, y, 20, 0, 2 * Math.PI);
        
        if (i === current) {
            ctx.fillStyle = '#ffaa00';
        } else if (visiting.has(i)) {
            ctx.fillStyle = '#ff00ff';
        } else if (visited.has(i)) {
            ctx.fillStyle = '#00ff41';
        } else {
            ctx.fillStyle = '#00ffff';
        }
        
        ctx.fill();
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = ctx.fillStyle;

        ctx.fillStyle = '#0a0e27';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(i, x, y);
        
        ctx.shadowBlur = 0;
}
}

async function dijkstraArray(canvasId, statsPrefix) {
    const startTime = performance.now();
    let operations = 0;
    const dist = Array(nodeCount).fill(Infinity);
    const visited = new Set();
    const prev = Array(nodeCount).fill(null);
    
    dist[sourceNode] = 0;

    updateStatus(statsPrefix, 'running');

    for (let i = 0; i < nodeCount; i++) {
        let minDist = Infinity;
        let u = -1;

        for (let j = 0; j < nodeCount; j++) {
            operations++;
            if (!visited.has(j) && dist[j] < minDist) {
                minDist = dist[j];
                u = j;
            }
        }

        if (u === -1) break;

        visited.add(u);
        updateStats(statsPrefix, operations, performance.now() - startTime, visited.size);
        
        const visiting = new Set();
        for (const edge of graph[u]) {
            visiting.add(edge.node);
        }
        
        drawGraph(canvasId, {visited, current: u, visiting});
        await sleep(parseInt(document.getElementById('speed').value));

        for (const edge of graph[u]) {
            operations++;
            const v = edge.node;
            const alt = dist[u] + edge.weight;
            
            if (alt < dist[v]) {
                dist[v] = alt;
                prev[v] = u;
            }
        }
    }

    const path = new Set();
    let curr = targetNode;
    while (curr !== null) {
        if (prev[curr] !== null) {
            path.add(`${curr}-${prev[curr]}`);
            path.add(`${prev[curr]}-${curr}`);
        }
        curr = prev[curr];
    }

    drawGraph(canvasId, {visited, path});
    updateStatus(statsPrefix, 'complete');
    
    return {
        time: performance.now() - startTime,
        operations,
        distance: dist[targetNode]
    };
}

async function dijkstraHeap(canvasId, statsPrefix) {
    const startTime = performance.now();
    let operations = 0;
    const dist = Array(nodeCount).fill(Infinity);
    const visited = new Set();
    const prev = Array(nodeCount).fill(null);
    const heap = new MinHeap();
    
    dist[sourceNode] = 0;
    heap.insert(sourceNode, 0);

    updateStatus(statsPrefix, 'running');

    while (!heap.isEmpty()) {
        const {node: u, dist: currentDist} = heap.extractMin();
        operations++;

        if (visited.has(u)) continue;
        if (currentDist > dist[u]) continue;

        visited.add(u);
        updateStats(statsPrefix, operations, performance.now() - startTime, visited.size);
        
        const visiting = new Set();
        for (const edge of graph[u]) {
            visiting.add(edge.node);
        }
        
        drawGraph(canvasId, {visited, current: u, visiting});
        await sleep(parseInt(document.getElementById('speed').value));

        for (const edge of graph[u]) {
            operations++;
            const v = edge.node;
            const alt = dist[u] + edge.weight;
            
            if (alt < dist[v]) {
                dist[v] = alt;
                prev[v] = u;
                heap.insert(v, alt);
            }
        }
    }

    const path = new Set();
    let curr = targetNode;
    while (curr !== null) {
        if (prev[curr] !== null) {
            path.add(`${curr}-${prev[curr]}`);
            path.add(`${prev[curr]}-${curr}`);
        }
        curr = prev[curr];
    }

    drawGraph(canvasId, {visited, path});
    updateStatus(statsPrefix, 'complete');
    
    return {
        time: performance.now() - startTime,
        operations,
        distance: dist[targetNode]
    };
}

async function runBoth() {
    if (isRunning) return;
    isRunning = true;

    document.getElementById('winnerBanner').style.display = 'none';
    
    const [arrayResult, heapResult] = await Promise.all([
        dijkstraArray('arrayCanvas', 'array'),
        dijkstraHeap('heapCanvas', 'heap')
    ]);

    const winner = arrayResult.time < heapResult.time ? 'Array' : 'Min-Heap';
    const timeDiff = Math.abs(arrayResult.time - heapResult.time).toFixed(2);
    const opsDiff = Math.abs(arrayResult.operations - heapResult.operations);
    
    const banner = document.getElementById('winnerBanner');
    banner.textContent = `🏆 ${winner} Implementation Won! Faster by ${timeDiff}ms with ${opsDiff} fewer operations`;
    banner.style.display = 'block';

    isRunning = false;
}

function updateStats(prefix, ops, time, visited) {
    document.getElementById(`${prefix}Ops`).textContent = ops;
    document.getElementById(`${prefix}Time`).textContent = time.toFixed(2);
    document.getElementById(`${prefix}Visited`).textContent = visited;
}

function updateStatus(prefix, status) {
    const statusEl = document.getElementById(`${prefix}Status`);
    statusEl.className = `visualizer-status status-${status}`;
    statusEl.textContent = status.charAt(0).toUpperCase() + status.slice(1);
}

function resetVisualization() {
    updateStatus('array', 'ready');
    updateStatus('heap', 'ready');
    updateStats('array', 0, 0, 0);
    updateStats('heap', 0, 0, 0);
    document.getElementById('winnerBanner').style.display = 'none';
    drawGraph('arrayCanvas');
    drawGraph('heapCanvas');
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

window.onload = () => {
    generateGraph();
};
