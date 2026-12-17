import { LEVELS } from './levels.js';
import { drawScene } from './scene.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const WIDTH = 1280;
const HEIGHT = 720;
const HUD_H = 84;
const PANEL_W = 616;
const PANEL_H = 600;
const PANEL_Y = 100;
const PANEL1_X = 16;
const PANEL2_X = 648;

let state = {
    mode: 'cover', // cover, playing, paused, win, gameover
    levelIdx: 0,
    found: new Set(),
    score: 0,
    time: 0,
    totalTime: 0,
    hint: { active: false, id: null, time: 0, cooldown: 0 },
    streak: 0,
    muted: false,
    stars: 0,
    lastFeedback: null, // { x, y, type, time }
    shot: 0
};

// Audio
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
    if (state.muted) return;
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'ding') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.2);
        } else if (type === 'buzz') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(110, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
        } else if (type === 'fanfare') {
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((f, i) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                o.connect(g);
                g.connect(audioCtx.destination);
                o.frequency.setValueAtTime(f, audioCtx.currentTime + i * 0.1);
                g.gain.setValueAtTime(0.1, audioCtx.currentTime + i * 0.1);
                g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.1 + 0.4);
                o.start(audioCtx.currentTime + i * 0.1);
                o.stop(audioCtx.currentTime + i * 0.1 + 0.4);
            });
        }
    } catch(e) {}
}

function initLevel(idx) {
    if (idx >= LEVELS.length) idx = 0;
    state.levelIdx = idx;
    const level = LEVELS[idx];
    state.found = new Set();
    state.time = level.time;
    state.totalTime = level.time;
    state.mode = 'playing';
    state.streak = 0;
    state.hint = { active: false, id: null, time: 0, cooldown: 0 };
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function update(dt) {
    if (state.mode === 'playing') {
        state.time -= dt / 1000;
        if (state.time <= 0) {
            state.time = 0;
            state.mode = 'gameover';
        }
        if (state.hint.cooldown > 0) state.hint.cooldown -= dt / 1000;
        if (state.hint.active) {
            state.hint.time -= dt / 1000;
            if (state.hint.time <= 0) state.hint.active = false;
        }
    }
    if (state.lastFeedback && performance.now() - state.lastFeedback.time > 1000) {
        state.lastFeedback = null;
    }
}

function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    if (state.mode === 'cover') {
        drawCover();
    } else {
        drawHUD();
        drawGame();
        if (state.mode === 'paused') drawOverlay('PAUSED', 'Press P to Resume');
        if (state.mode === 'win') drawWin();
        if (state.mode === 'gameover') drawOverlay('GAME OVER', 'Press R to Retry');
    }

    if (state.shot > 0 && !window.__shotReady) {
        window.__shotReady = true;
    }
}

function drawHUD() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, WIDTH, HUD_H);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Twin Lantern Cove', 20, 35);
    
    const level = LEVELS[state.levelIdx];
    ctx.font = '20px sans-serif';
    ctx.fillText(`LEVEL ${state.levelIdx + 1}`, 20, 65);
    
    const total = level.diffs.length;
    ctx.textAlign = 'center';
    ctx.fillText(`FOUND ${state.found.size}/${total}`, WIDTH / 2 - 120, 35);
    ctx.fillText(`LEFT ${total - state.found.size}`, WIDTH / 2 - 120, 65);
    
    // SCORE and TIME placed cleanly without overlapping
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`SCORE: ${state.score}`, WIDTH / 2 + 20, 35);
    ctx.fillText(`TIME: ${Math.ceil(state.time)}s`, WIDTH / 2 + 20, 65);

    // Timer bar
    const barW = 180;
    const barH = 16;
    const barX = WIDTH / 2 + 150;
    const barY = 52;
    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, barW, barH);
    const p = Math.max(0, state.time / state.totalTime);
    ctx.fillStyle = p > 0.3 ? '#4caf50' : '#f44336';
    ctx.fillRect(barX, barY, barW * p, barH);
    
    // Hint Button
    const btnX = WIDTH - 120;
    const btnY = 20;
    const btnW = 100;
    const btnH = 44;
    ctx.fillStyle = (state.hint.cooldown > 0 || state.mode !== 'playing') ? '#555' : '#ffb703';
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HINT', btnX + btnW / 2, btnY + 28);
}

function drawGame() {
    const level = LEVELS[state.levelIdx];
    const diffIds = level.diffs.map(d => d.id);
    
    // Panels
    drawScene(ctx, PANEL1_X, PANEL_Y, PANEL_W, PANEL_H, new Set(), performance.now());
    drawScene(ctx, PANEL2_X, PANEL_Y, PANEL_W, PANEL_H, new Set(diffIds), performance.now());

    // Found rings
    level.diffs.forEach(d => {
        if (state.found.has(d.id)) {
            drawMark(PANEL1_X + d.x * PANEL_W, PANEL_Y + d.y * PANEL_H, d.r * PANEL_W, 'gold');
            drawMark(PANEL2_X + d.x * PANEL_W, PANEL_Y + d.y * PANEL_H, d.r * PANEL_W, 'gold');
        }
    });

    // Hint Pulse
    if (state.hint.active) {
        const d = level.diffs.find(df => df.id === state.hint.id);
        if (d) {
            const pulse = 1 + 0.2 * Math.sin(performance.now() / 100);
            drawMark(PANEL2_X + d.x * PANEL_W, PANEL_Y + d.y * PANEL_H, d.r * PANEL_W * pulse, 'rgba(255, 255, 255, 0.8)', false);
        }
    }

    // Feedback
    if (state.lastFeedback) {
        ctx.save();
        ctx.globalAlpha = 1 - (performance.now() - state.lastFeedback.time) / 1000;
        ctx.font = 'bold 40px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = state.lastFeedback.type === 'check' ? '#4caf50' : '#f44336';
        ctx.fillText(state.lastFeedback.type === 'check' ? '✓' : '✗', state.lastFeedback.x, state.lastFeedback.y);
        ctx.restore();
    }
}

function drawMark(x, y, r, color, withCheck = true) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, PANEL_W * 0.055), 0, Math.PI * 2);
    ctx.stroke();
    if (withCheck) {
        ctx.fillStyle = color;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓', x, y + 7);
    }
}

function drawCover() {
    // Full-bleed harbor panels background
    const level = LEVELS[state.levelIdx];
    const diffIds = level.diffs.map(d => d.id);
    drawScene(ctx, 0, 0, WIDTH / 2, HEIGHT, new Set(), performance.now());
    drawScene(ctx, WIDTH / 2, 0, WIDTH / 2, HEIGHT, new Set(diffIds), performance.now());

    // Translucent title band, sized to hold every cover line
    ctx.fillStyle = "rgba(13, 19, 38, 0.78)";
    ctx.fillRect(0, HEIGHT * 0.27, WIDTH, HEIGHT * 0.46);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 72px sans-serif";
    ctx.fillText("Twin Lantern Cove", WIDTH / 2, HEIGHT / 2 - 70);

    ctx.font = "bold 32px sans-serif";
    ctx.fillStyle = "#ffb703";
    ctx.fillText("Click the differences!", WIDTH / 2, HEIGHT / 2 - 20);

    ctx.font = "bold 26px sans-serif";
    ctx.fillStyle = "#fff";
    ctx.fillText(level.name, WIDTH / 2, HEIGHT / 2 + 25);

    ctx.font = "22px sans-serif";
    ctx.fillStyle = "#cfe3ff";
    ctx.fillText(`${level.diffs.length} differences · ${level.time} seconds · wrong clicks cost time`, WIDTH / 2, HEIGHT / 2 + 60);

    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#9fb3d9";
    ctx.fillText("H hint   ·   P pause   ·   M mute   ·   R restart", WIDTH / 2, HEIGHT / 2 + 92);

    ctx.font = "bold 24px sans-serif";
    ctx.fillStyle = "#fff";
    ctx.fillText("Press ENTER or CLICK to Start", WIDTH / 2, HEIGHT / 2 + 132);
}


function drawWin() {
    ctx.save();

    // Dim overlay
    ctx.fillStyle = 'rgba(8,12,28,0.62)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Deterministic falling confetti
    const confettiColors = ['#ffb703', '#2ec4b6', '#ff5d8f', '#ffffff', '#ffd166'];
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
    for (let i = 0; i < 80; i++) {
        const color = confettiColors[i % confettiColors.length];
        const alpha = 0.55 + ((i * 17) % 35) / 100;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;

        const x = (i * 37 + (i % 7) * 11) % WIDTH;
        const speed = 0.5 + (i % 5) * 0.2;
        const y = (i * 23 + now * 0.05 * speed) % (HEIGHT + 40) - 20;

        const size = 6 + (i % 5);
        if (i % 2 === 0) {
            ctx.beginPath();
            ctx.arc(x, y, size / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
    }
    ctx.globalAlpha = 1.0;

    // Centered rounded panel
    const panelX = 330;
    const panelY = 150;
    const panelW = 620;
    const panelH = 420;
    const panelR = 28;

    ctx.fillStyle = 'rgba(15,23,48,0.94)';
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 3;

    if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, panelR);
        ctx.fill();
        ctx.stroke();
    } else {
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeRect(panelX, panelY, panelW, panelH);
    }

    // Fainter inner stroke inset by 10px
    ctx.strokeStyle = 'rgba(255,183,3,0.35)';
    ctx.lineWidth = 1;
    if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(panelX + 10, panelY + 10, panelW - 20, panelH - 20, Math.max(0, panelR - 10));
        ctx.stroke();
    } else {
        ctx.strokeRect(panelX + 10, panelY + 10, panelW - 20, panelH - 20);
    }

    // Inside content (all centered)
    ctx.textAlign = 'center';

    // LEVEL CLEAR!
    ctx.font = 'bold 60px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('LEVEL CLEAR!', WIDTH / 2, 240);

    // Gold underline bar
    ctx.fillStyle = '#ffb703';
    ctx.fillRect(WIDTH / 2 - 90, 256, 180, 6);

    // Differences found message
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#9fe8ff';
    ctx.fillText(`All ${LEVELS[state.levelIdx].diffs.length} differences found!`, WIDTH / 2, 298);

    // Three stars at y 372
    ctx.font = '76px sans-serif';
    const starXs = [WIDTH / 2 - 90, WIDTH / 2, WIDTH / 2 + 90];
    for (let i = 0; i < 3; i++) {
        if (i < state.stars) {
            ctx.fillStyle = '#ffb703';
            ctx.shadowColor = '#ffb703';
            ctx.shadowBlur = 18;
            ctx.fillText('★', starXs[i], 372);
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
        } else {
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.fillText('☆', starXs[i], 372);
        }
    }

    // Score
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`Score: ${state.score}`, WIDTH / 2, 428);

    // Time left
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#cfe3ff';
    ctx.fillText(`Time left: ${Math.ceil(state.time)}s`, WIDTH / 2, 460);

    // Gold pill button
    const btnW = 440;
    const btnH = 54;
    const btnX = WIDTH / 2 - btnW / 2;
    const btnY = 486;

    ctx.fillStyle = '#ffb703';
    if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(btnX, btnY, btnW, btnH, btnH / 2);
        ctx.fill();
    } else {
        ctx.fillRect(btnX, btnY, btnW, btnH);
    }

    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#1a1a2e';
    ctx.fillText('Press ENTER for Next Level', WIDTH / 2, 521);

    ctx.restore();
}

function drawOverlay(title, sub) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(title, WIDTH / 2, HEIGHT / 2 - 20);
    ctx.font = '24px sans-serif';
    ctx.fillText(sub, WIDTH / 2, HEIGHT / 2 + 40);
}

function handleClick(e) {
    if (state.mode !== 'playing') {
        if (state.mode === 'cover' || state.mode === 'win') {
            nextLevel();
        } else if (state.mode === 'gameover') {
            initLevel(state.levelIdx);
        } else if (state.mode === 'paused') {
            state.mode = 'playing';
        }
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (WIDTH / rect.width);
    const my = (e.clientY - rect.top) * (HEIGHT / rect.height);

    // Hint Button
    if (mx >= WIDTH - 120 && mx <= WIDTH - 20 && my >= 20 && my <= 64) {
        useHint();
        return;
    }

    // Panels
    let px, py, inPanel = false;
    if (mx >= PANEL1_X && mx <= PANEL1_X + PANEL_W && my >= PANEL_Y && my <= PANEL_Y + PANEL_H) {
        px = (mx - PANEL1_X) / PANEL_W;
        py = (my - PANEL_Y) / PANEL_H;
        inPanel = true;
    } else if (mx >= PANEL2_X && mx <= PANEL2_X + PANEL_W && my >= PANEL_Y && my <= PANEL_Y + PANEL_H) {
        px = (mx - PANEL2_X) / PANEL_W;
        py = (my - PANEL_Y) / PANEL_H;
        inPanel = true;
    }

    if (inPanel) {
        const level = LEVELS[state.levelIdx];
        let foundAny = false;
        level.diffs.forEach(d => {
            const dx = px - d.x;
            const dy = py - d.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const r = Math.max(d.r, 0.055);
            if (dist < r && !state.found.has(d.id)) {
                state.found.add(d.id);
                state.streak++;
                state.score += 100 + (state.streak > 1 ? state.streak * 10 : 0);
                playSound('ding');
                state.lastFeedback = { x: mx, y: my, type: 'check', time: performance.now() };
                foundAny = true;
                
                if (state.found.size === level.diffs.length) {
                    winLevel();
                }
            }
        });

        if (!foundAny) {
            state.streak = 0;
            state.time -= 5;
            playSound('buzz');
            state.lastFeedback = { x: mx, y: my, type: 'x', time: performance.now() };
        }
    }
}

function useHint() {
    if (state.hint.cooldown > 0 || state.mode !== 'playing') return;
    const level = LEVELS[state.levelIdx];
    const remaining = level.diffs.filter(d => !state.found.has(d.id));
    if (remaining.length > 0) {
        const target = remaining[Math.floor(Math.random() * remaining.length)];
        state.hint.active = true;
        state.hint.id = target.id;
        state.hint.time = 2;
        state.hint.cooldown = 10;
        state.score = Math.max(0, state.score - 30);
    }
}

function winLevel() {
    state.mode = 'win';
    playSound('fanfare');
    const p = state.time / state.totalTime;
    if (p > 0.6) state.stars = 3;
    else if (p > 0.3) state.stars = 2;
    else state.stars = 1;
    state.score += Math.floor(state.time * 10);
}

function nextLevel() {
    if (state.mode === 'win' || state.mode === 'cover') {
        if (state.mode === 'win' && state.levelIdx + 1 < LEVELS.length) {
            initLevel(state.levelIdx + 1);
        } else {
            initLevel(state.levelIdx);
        }
    }
}

function handleKey(e) {
    if (e.key === 'Enter') {
        if (state.mode === 'cover' || state.mode === 'win') nextLevel();
        else if (state.mode === 'gameover') initLevel(state.levelIdx);
    } else if (e.key === 'p' || e.key === 'P') {
        if (state.mode === 'playing') state.mode = 'paused';
        else if (state.mode === 'paused') state.mode = 'playing';
    } else if (e.key === 'r' || e.key === 'R') {
        initLevel(state.levelIdx);
    } else if (e.key === 'h' || e.key === 'H') {
        useHint();
    } else if (e.key === 'm' || e.key === 'M') {
        state.muted = !state.muted;
    } else if (e.key === '1') {
        initLevel(0);
    } else if (e.key === '2') {
        initLevel(1);
    } else if (e.key === '3') {
        initLevel(2);
    }
}

canvas.addEventListener('mousedown', handleClick);
window.addEventListener('keydown', handleKey);

let lastTime = performance.now();
function loop(t) {
    const dt = t - lastTime;
    lastTime = t;
    update(dt);
    draw();
    requestAnimationFrame(loop);
}

// Initial state for shots
if (window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const shot = parseInt(params.get('shot'));
    if (shot) {
        state.shot = shot;
        applyShot(state);
    }
}

requestAnimationFrame(loop);
