// app.js - Enhanced with Animations, INR, and Timetable

const LINES = {
    RED: { id: 0, color: '#ef4444', name: 'Red Line' },
    BLUE: { id: 1, color: '#3b82f6', name: 'Blue Line' },
    YELLOW: { id: 2, color: '#eab308', name: 'Yellow Line' },
    GREEN: { id: 3, color: '#22c55e', name: 'Green Line' }
};

const MODES = { FASTEST: 0, MIN_INTERCHANGE: 1, CHEAPEST: 2, TOURIST: 3, CROWD_AWARE: 4, ASTAR: 5 };
const TIME_OF_DAY = { OFF_PEAK: 0, PEAK: 1, LATE_NIGHT: 2 };
const INR_CONVERSION = 8.5; // Example conversion to INR

const STATIONS = [
    { id: 0, name: "Airport", lines: [0], x: 60, y: 390, tourist: true, crowd: 2, desc: "Intl Airport" },
    { id: 1, name: "Business District", lines: [0], x: 180, y: 330, tourist: false, crowd: 3, desc: "" },
    { id: 2, name: "Central Station", lines: [0, 1], x: 320, y: 290, tourist: false, crowd: 5, desc: "Main interchange" },
    { id: 3, name: "Old Town", lines: [0, 3], x: 460, y: 280, tourist: true, crowd: 3, desc: "Historic quarter" },
    { id: 4, name: "University", lines: [0, 2], x: 620, y: 290, tourist: false, crowd: 4, desc: "" },
    { id: 5, name: "Sports Arena", lines: [0], x: 745, y: 340, tourist: true, crowd: 4, desc: "Sports Complex" },
    { id: 6, name: "North Terminal", lines: [0], x: 870, y: 400, tourist: false, crowd: 1, desc: "" },
    { id: 7, name: "Harbor", lines: [1], x: 190, y: 560, tourist: true, crowd: 2, desc: "Fish Market" },
    { id: 8, name: "Tech Hub", lines: [1], x: 255, y: 425, tourist: false, crowd: 2, desc: "" },
    { id: 9, name: "Museum Quarter", lines: [1, 2], x: 375, y: 155, tourist: true, crowd: 4, desc: "National Museum" },
    { id: 10, name: "Shopping District", lines: [1], x: 480, y: 75, tourist: true, crowd: 4, desc: "Grand Mall" },
    { id: 11, name: "Riverside", lines: [1], x: 570, y: 85, tourist: false, crowd: 2, desc: "" },
    { id: 12, name: "East End", lines: [1], x: 680, y: 95, tourist: false, crowd: 1, desc: "" },
    { id: 13, name: "West Gate", lines: [2], x: 80, y: 80, tourist: false, crowd: 1, desc: "" },
    { id: 14, name: "Convention Center", lines: [2], x: 195, y: 115, tourist: false, crowd: 2, desc: "" },
    { id: 15, name: "Parliament", lines: [2, 3], x: 495, y: 185, tourist: false, crowd: 3, desc: "" },
    { id: 16, name: "Botanical Garden", lines: [2], x: 705, y: 185, tourist: true, crowd: 1, desc: "Gardens" },
    { id: 17, name: "Industrial Zone", lines: [3], x: 405, y: 555, tourist: false, crowd: 1, desc: "" },
    { id: 18, name: "Market Place", lines: [3], x: 445, y: 445, tourist: false, crowd: 2, desc: "" },
    { id: 19, name: "Grand Hotel", lines: [3], x: 580, y: 125, tourist: true, crowd: 2, desc: "Historic Hotel" },
    { id: 20, name: "Hilltop Resort", lines: [3], x: 625, y: 55, tourist: true, crowd: 1, desc: "Scenic Viewpoint" }
];

const EDGES_DATA = [
    // [src, dst, line, distKm, baseTimeMin, baseFare, peakTimeMul, peakFareMul]
    [0, 1, 0, 3.0, 5, 25, 1.25, 1.10], [1, 2, 0, 2.5, 4, 22, 1.30, 1.15],
    [2, 3, 0, 2.5, 4, 22, 1.40, 1.20], [3, 4, 0, 3.0, 5, 25, 1.35, 1.15],
    [4, 5, 0, 2.5, 4, 22, 1.30, 1.15], [5, 6, 0, 2.0, 3, 20, 1.25, 1.10],
    [7, 8, 1, 2.0, 4, 22, 1.25, 1.10], [8, 2, 1, 2.5, 5, 25, 1.40, 1.20],
    [2, 9, 1, 2.0, 4, 22, 1.40, 1.20], [9, 10, 1, 2.0, 3, 20, 1.30, 1.15],
    [10, 11, 1, 1.5, 3, 18, 1.25, 1.10], [11, 12, 1, 1.5, 3, 18, 1.20, 1.10],
    [13, 14, 2, 2.0, 4, 22, 1.25, 1.10], [14, 9, 2, 2.5, 5, 25, 1.35, 1.15],
    [9, 15, 2, 2.5, 4, 22, 1.35, 1.15], [15, 4, 2, 2.5, 4, 22, 1.35, 1.15],
    [4, 16, 2, 2.0, 4, 22, 1.25, 1.10],
    [17, 18, 3, 2.0, 4, 22, 1.25, 1.10], [18, 3, 3, 2.5, 5, 25, 1.30, 1.15],
    [3, 15, 3, 2.5, 5, 25, 1.35, 1.15], [15, 19, 3, 1.5, 3, 18, 1.25, 1.10],
    [19, 20, 3, 1.5, 3, 18, 1.20, 1.10]
];

let adj = Array.from({ length: STATIONS.length }, () => []);
EDGES_DATA.forEach(e => {
    let edge = { to: e[1], line: e[2], distKm: e[3], baseTimeMin: e[4], baseFare: e[5], peakTimeMul: e[6], peakFareMul: e[7] };
    adj[e[0]].push(edge);
    adj[e[1]].push({ ...edge, to: e[0] });
});

let currentTimeOfDay = TIME_OF_DAY.OFF_PEAK;
let timeMode = 'depart'; // 'depart' or 'arrive'

function getTimeMin(edge) { return currentTimeOfDay === TIME_OF_DAY.PEAK ? edge.baseTimeMin * edge.peakTimeMul : edge.baseTimeMin; }
function getFare(edge) { return currentTimeOfDay === TIME_OF_DAY.PEAK ? edge.baseFare * edge.peakFareMul : edge.baseFare; }

// Priority Queue
class PriorityQueue {
    constructor() { this.elements = []; }
    enqueue(item, priority) {
        this.elements.push({ item, priority });
        this.elements.sort((a, b) => a.priority - b.priority);
    }
    dequeue() { return this.elements.shift().item; }
    isEmpty() { return this.elements.length === 0; }
}

function accumulateStats(path, linePath) {
    let totalTime = 0, totalFare = 0, totalDistance = 0, interchangeCount = 0;
    for (let i = 0; i < path.length - 1; i++) {
        let u = path[i], v = path[i + 1], li = linePath[i];
        let edge = adj[u].find(e => e.to === v && e.line === li);
        if (edge) {
            totalTime += getTimeMin(edge);
            totalFare += getFare(edge);
            totalDistance += edge.distKm;
        }
    }
    for (let i = 1; i < linePath.length; i++) {
        if (linePath[i] !== linePath[i - 1]) interchangeCount++;
    }
    return { totalTime, totalFare: totalFare * INR_CONVERSION, totalDistance, interchangeCount };
}

function dijkstraSimple(src, dst, weightFn) {
    let dist = Array(STATIONS.length).fill(Infinity);
    let prev = Array(STATIONS.length).fill(-1);
    let prevLine = Array(STATIONS.length).fill(-1);
    let pq = new PriorityQueue();
    dist[src] = 0; pq.enqueue(src, 0);
    
    while (!pq.isEmpty()) {
        let u = pq.dequeue();
        if (u === dst) break;
        for (let edge of adj[u]) {
            let nd = dist[u] + weightFn(edge);
            if (nd < dist[edge.to]) {
                dist[edge.to] = nd; prev[edge.to] = u; prevLine[edge.to] = edge.line;
                pq.enqueue(edge.to, nd);
            }
        }
    }
    if (dist[dst] === Infinity) return null;
    let path = [], linePath = [];
    for (let v = dst; v !== -1; v = prev[v]) path.unshift(v);
    for (let i = 1; i < path.length; i++) linePath.push(prevLine[path[i]]);
    return { path, linePath, ...accumulateStats(path, linePath) };
}

function dijkstraMinInterchange(src, dst) {
    const PENALTY = 10.0; const NLIN = 4, SPN = NLIN + 1;
    const stateOf = (st, ln) => st * SPN + (ln + 1);
    const stOf = (s) => Math.floor(s / SPN);
    const lnOf = (s) => (s % SPN) - 1;
    let dist = Array(STATIONS.length * SPN).fill(Infinity);
    let prevS = Array(STATIONS.length * SPN).fill(-1);
    let start = stateOf(src, -1);
    dist[start] = 0; let pq = new PriorityQueue(); pq.enqueue(start, 0);
    
    while (!pq.isEmpty()) {
        let s = pq.dequeue(); let st = stOf(s), ln = lnOf(s);
        if (st === dst) break;
        for (let edge of adj[st]) {
            let w = getTimeMin(edge);
            if (ln !== -1 && edge.line !== ln) w += PENALTY;
            let ns = stateOf(edge.to, edge.line);
            let nd = dist[s] + w;
            if (nd < dist[ns]) {
                dist[ns] = nd; prevS[ns] = s; pq.enqueue(ns, nd);
            }
        }
    }
    let best = Infinity, bestS = -1;
    for (let l = -1; l < NLIN; l++) {
        let s = stateOf(dst, l);
        if (dist[s] < best) { best = dist[s]; bestS = s; }
    }
    if (best === Infinity) return null;
    let seq = [];
    for (let cur = bestS; cur !== -1 && cur !== start; cur = prevS[cur]) seq.unshift(cur);
    seq.unshift(start);
    let path = [], linePath = [];
    for (let i = 0; i < seq.length; i++) {
        path.push(stOf(seq[i]));
        if (i > 0) linePath.push(lnOf(seq[i]));
    }
    return { path, linePath, ...accumulateStats(path, linePath) };
}

function heuristic(a, b) {
    const UPM = 4.0;
    let dx = STATIONS[a].x - STATIONS[b].x, dy = STATIONS[a].y - STATIONS[b].y;
    return Math.sqrt(dx * dx + dy * dy) / UPM;
}

function aStarRoute(src, dst) {
    let gCost = Array(STATIONS.length).fill(Infinity), prev = Array(STATIONS.length).fill(-1), prevLine = Array(STATIONS.length).fill(-1);
    let pq = new PriorityQueue(); gCost[src] = 0; pq.enqueue(src, heuristic(src, dst));
    
    while (!pq.isEmpty()) {
        let u = pq.dequeue(); if (u === dst) break;
        for (let edge of adj[u]) {
            let ng = gCost[u] + getTimeMin(edge);
            if (ng < gCost[edge.to]) {
                gCost[edge.to] = ng; prev[edge.to] = u; prevLine[edge.to] = edge.line;
                pq.enqueue(edge.to, ng + heuristic(edge.to, dst));
            }
        }
    }
    if (gCost[dst] === Infinity) return null;
    let path = [], linePath = [];
    for (let v = dst; v !== -1; v = prev[v]) path.unshift(v);
    for (let i = 1; i < path.length; i++) linePath.push(prevLine[path[i]]);
    return { path, linePath, ...accumulateStats(path, linePath) };
}

function findRoute(src, dst, mode) {
    if (src === dst) return { path: [src], linePath: [], totalTime: 0, totalFare: 0, totalDistance: 0, interchangeCount: 0 };
    switch (parseInt(mode)) {
        case MODES.FASTEST: return dijkstraSimple(src, dst, e => getTimeMin(e));
        case MODES.MIN_INTERCHANGE: return dijkstraMinInterchange(src, dst);
        case MODES.CHEAPEST: return dijkstraSimple(src, dst, e => getFare(e));
        case MODES.CROWD_AWARE: return dijkstraSimple(src, dst, e => getTimeMin(e) * (1.0 + 0.6 * (STATIONS[e.to].crowd / 5.0)));
        case MODES.ASTAR: return aStarRoute(src, dst);
        case MODES.TOURIST: return dijkstraSimple(src, dst, e => getTimeMin(e));
        default: return dijkstraSimple(src, dst, e => getTimeMin(e));
    }
}

// --- Timetable Logic ---
function generateTimetable(route, userTimeStr, mode) {
    let [hh, mm] = userTimeStr.split(':').map(Number);
    let totalMinutes = hh * 60 + mm;
    let routeDuration = Math.round(route.totalTime);
    
    let baseTime = (mode === 'depart') ? totalMinutes : totalMinutes - routeDuration;
    // Align to 10 min frequency
    let trainDeparture = Math.ceil(baseTime / 10) * 10;
    
    // Generate a full day timetable
    let schedule = [];
    let startMin = 5 * 60 + 30; // 05:30
    let endMin = 23 * 60 + 30; // 23:30
    
    for (let t = startMin; t <= endMin; t += 10) {
        schedule.push({ depart: t, arrive: t + routeDuration });
    }
    
    let selectedTrain = schedule.find(tr => tr.depart >= baseTime);
    if (!selectedTrain) selectedTrain = schedule[schedule.length - 1]; // Last train
    
    return { schedule, selectedTrain };
}

function formatTime(totalMins) {
    if (totalMins < 0) totalMins += 24 * 60;
    if (totalMins >= 24 * 60) totalMins -= 24 * 60;
    let h = Math.floor(totalMins / 60).toString().padStart(2, '0');
    let m = (totalMins % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
}

// --- App Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    const srcSelect = document.getElementById("source");
    const dstSelect = document.getElementById("destination");
    
    STATIONS.forEach(s => {
        srcSelect.add(new Option(s.name, s.id));
        dstSelect.add(new Option(s.name, s.id));
    });
    dstSelect.value = "6";

    const canvas = document.getElementById("metro-map");
    const ctx = canvas.getContext("2d");
    let currentRoute = null;
    let scale = 1, offsetX = 0, offsetY = 0;
    let isDragging = false, startX, startY;
    let animationPhase = 0; // For glowing path animation
    
    function resizeCanvas() {
        let parent = canvas.parentElement;
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        centerMap();
    }
    
    function centerMap() {
        scale = Math.min(canvas.width / 1000, canvas.height / 700) * 0.9;
        offsetX = (canvas.width - 1000 * scale) / 2 + 50;
        offsetY = (canvas.height - 700 * scale) / 2 + 50;
    }
    
    window.addEventListener("resize", resizeCanvas);
    canvas.addEventListener("mousedown", e => { isDragging = true; startX = e.clientX - offsetX; startY = e.clientY - offsetY; });
    window.addEventListener("mouseup", () => isDragging = false);
    window.addEventListener("mousemove", e => {
        if (isDragging) { offsetX = e.clientX - startX; offsetY = e.clientY - startY; }
        handleTooltip(e);
    });
    
    document.getElementById("zoom-in").addEventListener("click", () => scale *= 1.2);
    document.getElementById("zoom-out").addEventListener("click", () => scale /= 1.2);
    document.getElementById("reset-view").addEventListener("click", centerMap);
    
    document.getElementById("swap-btn").addEventListener("click", () => {
        [srcSelect.value, dstSelect.value] = [dstSelect.value, srcSelect.value];
    });
    
    // Time Mode Toggles
    const btnDepart = document.getElementById("btn-depart");
    const btnArrive = document.getElementById("btn-arrive");
    const timeLabel = document.getElementById("time-label");
    
    btnDepart.addEventListener("click", () => {
        timeMode = 'depart';
        btnDepart.classList.add("active"); btnArrive.classList.remove("active");
        timeLabel.innerText = "Departure Time";
    });
    
    btnArrive.addEventListener("click", () => {
        timeMode = 'arrive';
        btnArrive.classList.add("active"); btnDepart.classList.remove("active");
        timeLabel.innerText = "Arrival Time";
    });

    document.getElementById("find-route-btn").addEventListener("click", () => {
        let src = parseInt(srcSelect.value);
        let dst = parseInt(dstSelect.value);
        let mode = document.getElementById("mode").value;
        currentTimeOfDay = parseInt(document.getElementById("time-of-day").value);
        
        currentRoute = findRoute(src, dst, mode);
        updateResultsPanel(currentRoute);
    });

    function getLineColor(lineId) {
        return Object.values(LINES).find(l => l.id === lineId).color;
    }

    function renderLoop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.scale(scale, scale);
        
        // Draw dimmed edges
        ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round";
        EDGES_DATA.forEach(e => {
            let u = STATIONS[e[0]], v = STATIONS[e[1]];
            ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y);
            ctx.strokeStyle = getLineColor(e[2]);
            ctx.globalAlpha = currentRoute ? 0.2 : 0.6;
            ctx.stroke();
        });
        
        // Animated Glowing Path
        if (currentRoute && currentRoute.path.length > 1) {
            ctx.globalAlpha = 1.0;
            animationPhase += 0.05;
            
            for (let i = 0; i < currentRoute.path.length - 1; i++) {
                let u = STATIONS[currentRoute.path[i]], v = STATIONS[currentRoute.path[i+1]];
                let lineId = currentRoute.linePath[i];
                let color = getLineColor(lineId);
                
                ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y);
                ctx.strokeStyle = color;
                ctx.lineWidth = 8;
                
                // Pulsing glow effect
                let glow = 5 + Math.sin(animationPhase + i) * 10;
                ctx.shadowColor = color;
                ctx.shadowBlur = Math.max(0, glow);
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
        }
        
        // Draw Stations
        ctx.globalAlpha = 1.0;
        STATIONS.forEach(s => {
            let isRouteStn = currentRoute && currentRoute.path.includes(s.id);
            let isSrc = currentRoute && currentRoute.path[0] === s.id;
            let isDst = currentRoute && currentRoute.path[currentRoute.path.length - 1] === s.id;
            
            ctx.beginPath();
            ctx.arc(s.x, s.y, isSrc || isDst ? 10 : (isRouteStn ? 8 : 6), 0, Math.PI * 2);
            ctx.fillStyle = isSrc ? "#22c55e" : (isDst ? "#ef4444" : "#ffffff");
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = isRouteStn ? "#ffffff" : "#1e293b";
            ctx.stroke();
            
            if (!currentRoute || isRouteStn) {
                ctx.fillStyle = isRouteStn ? "#ffffff" : "#94a3b8";
                ctx.font = isRouteStn ? "bold 14px Inter" : "12px Inter";
                ctx.textAlign = "center";
                ctx.fillText(s.name, s.x, s.y - 15);
            }
        });
        
        ctx.restore();
        requestAnimationFrame(renderLoop);
    }

    function updateResultsPanel(route) {
        const panel = document.getElementById("results-panel");
        const ttTable = document.getElementById("timetable-body");
        if (!route || route.path.length === 0) {
            panel.classList.add("hidden");
            ttTable.innerHTML = `<tr><td colspan="3" style="color: var(--text-muted); text-align:center;">Plan a route to see schedule</td></tr>`;
            return;
        }
        
        panel.classList.remove("hidden");
        document.getElementById("res-time").innerText = Math.round(route.totalTime) + " min";
        document.getElementById("res-fare").innerText = "₹" + route.totalFare.toFixed(2);
        document.getElementById("res-dist").innerText = route.totalDistance.toFixed(1) + " km";
        document.getElementById("res-interchanges").innerText = route.interchangeCount;
        
        let userTime = document.getElementById("journey-time").value;
        let tt = generateTimetable(route, userTime, timeMode);
        
        // Update Schedule Card
        document.getElementById("schedule-card").innerHTML = `
            <div class="sched-row">
                <span class="sched-label">Boarding at ${STATIONS[route.path[0]].name}</span>
                <span class="sched-val highlight">${formatTime(tt.selectedTrain.depart)}</span>
            </div>
            <div class="sched-row">
                <span class="sched-label">Arriving at ${STATIONS[route.path[route.path.length-1]].name}</span>
                <span class="sched-val highlight">${formatTime(tt.selectedTrain.arrive)}</span>
            </div>
        `;
        
        // Update Full Timetable
        ttTable.innerHTML = "";
        let nowMins = new Date().getHours() * 60 + new Date().getMinutes();
        
        tt.schedule.forEach(tr => {
            let isSelected = tr === tt.selectedTrain;
            let isPast = tr.depart < nowMins;
            let rowCls = isSelected ? 'next-train' : (isPast ? 'past-train' : '');
            let statCls = isSelected ? 'status-next' : (isPast ? 'status-past' : 'status-upcoming');
            let statTxt = isSelected ? 'Selected' : (isPast ? 'Departed' : 'Scheduled');
            
            ttTable.innerHTML += `
                <tr class="${rowCls}">
                    <td>${formatTime(tr.depart)}</td>
                    <td>${formatTime(tr.arrive)}</td>
                    <td><span class="status-badge ${statCls}">${statTxt}</span></td>
                </tr>
            `;
        });
        
        // Scroll to selected train
        setTimeout(() => {
            let selRow = document.querySelector('.next-train');
            if (selRow) selRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);

        // Update Steps
        const stepsUl = document.getElementById("route-steps");
        stepsUl.innerHTML = "";
        for (let i = 0; i < route.path.length; i++) {
            let s = STATIONS[route.path[i]];
            let li = document.createElement("li");
            let timeAtStation = tt.selectedTrain.depart;
            
            if (i > 0) {
                // Calculate accumulated time to this station
                let tempRoute = { path: route.path.slice(0, i+1), linePath: route.linePath.slice(0, i) };
                let stats = accumulateStats(tempRoute.path, tempRoute.linePath);
                timeAtStation += Math.round(stats.totalTime);
            }

            let timeStr = formatTime(timeAtStation);
            
            if (i === 0) {
                li.innerHTML = `<strong>${s.name}</strong> <span class="step-time">${timeStr}</span>`;
                li.style.borderLeftColor = getLineColor(route.linePath[0]);
            } else if (i === route.path.length - 1) {
                li.innerHTML = `<strong>${s.name}</strong> <span class="step-time">${timeStr}</span>`;
                li.style.borderLeftColor = getLineColor(route.linePath[route.linePath.length - 1]);
            } else {
                let prevLine = route.linePath[i - 1], nextLine = route.linePath[i];
                if (prevLine !== nextLine) {
                    li.innerHTML = `Transfer at <strong>${s.name}</strong> <span class="step-time">${timeStr}</span>`;
                    li.style.borderLeftColor = "#eab308";
                } else {
                    li.innerHTML = `${s.name} <span class="step-time">${timeStr}</span>`;
                    li.style.borderLeftColor = getLineColor(nextLine);
                }
            }
            stepsUl.appendChild(li);
        }
    }

    function handleTooltip(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = (e.clientX - rect.left - offsetX) / scale;
        const mouseY = (e.clientY - rect.top - offsetY) / scale;
        
        let hoveredStation = STATIONS.find(s => Math.hypot(s.x - mouseX, s.y - mouseY) < 15);
        const tooltip = document.getElementById("station-tooltip");
        
        if (hoveredStation) {
            tooltip.style.left = e.clientX + "px"; tooltip.style.top = e.clientY + "px";
            let linesHtml = hoveredStation.lines.map(l => {
                let ln = Object.values(LINES).find(line => line.id === l);
                return `<span style="color: ${ln.color}; font-weight:bold;">${ln.name}</span>`;
            }).join(', ');
            
            tooltip.innerHTML = `
                <div class="tooltip-title">${hoveredStation.name}</div>
                <div style="font-size: 0.8rem; margin-bottom: 4px;">${linesHtml}</div>
                ${hoveredStation.tourist ? '<span style="color:#eab308; font-size:0.8rem;">⭐ Tourist Spot</span>' : ''}
                <div class="tooltip-crowd">Crowd: 
                    ${Array.from({length: 5}).map((_, i) => `<div class="crowd-dot" style="background: ${i < hoveredStation.crowd ? '#ef4444' : 'rgba(255,255,255,0.2)'}"></div>`).join('')}
                </div>
            `;
            tooltip.classList.remove("hidden");
        } else {
            tooltip.classList.add("hidden");
        }
    }
    
    setTimeout(resizeCanvas, 100);
    requestAnimationFrame(renderLoop);
});
