const Grapher = {

    COLORS: ['#e91e63', '#6366f1', '#06b6d4', '#f59e0b', '#22c55e', '#f43f5e'],

    state: {
        xMin: -10, xMax: 10,
        yMin: -10, yMax: 10,
        exprs: [],
        cv: null, ctx: null,
        ready: false,
        W: 720, H: 440
    },

    init() {
        const S = Grapher.state;
        if (S.ready) return;
        S.cv = document.getElementById('gcv');
        if (!S.cv) return;
        S.ctx = S.cv.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = S.cv.getBoundingClientRect();
        S.W = rect.width || 720;
        S.H = rect.height || 440;
        S.cv.width = S.W * dpr;
        S.cv.height = S.H * dpr;
        S.ctx.scale(dpr, dpr);
        S.cv.style.width = S.W + 'px';
        S.cv.style.height = S.H + 'px';

        S.cv.addEventListener('mousemove', e => {
            const r = S.cv.getBoundingClientRect();
            const x = S.xMin + (e.clientX - r.left) / r.width * (S.xMax - S.xMin);
            const y = S.yMax - (e.clientY - r.top) / r.height * (S.yMax - S.yMin);
            const d = document.getElementById('gcc');
            if (d) d.textContent = `x:${x.toFixed(2)} y:${y.toFixed(2)}`;
        });

        S.cv.addEventListener('wheel', e => {
            e.preventDefault();
            Grapher.zoom(e.deltaY > 0 ? 1.2 : 0.8);
        }, { passive: false });

        S.ready = true;
        Grapher.drawBackground();
    },

    toCanvas(x, y) {
        const S = Grapher.state;
        return {
            cx: ((x - S.xMin) / (S.xMax - S.xMin)) * S.W,
            cy: S.H - ((y - S.yMin) / (S.yMax - S.yMin)) * S.H
        };
    },

    niceStep(r) {
        if (r <= 0) return 1;
        const p = 10 ** Math.floor(Math.log10(r));
        const n = r / p;
        return n <= 1.5 ? p : n <= 3.5 ? 2 * p : n <= 7.5 ? 5 * p : 10 * p;
    },

    drawBackground() {
        const S = Grapher.state;
        const ctx = S.ctx, W = S.W, H = S.H;
        const dk = !document.body.classList.contains('light');

        ctx.fillStyle = dk ? '#0d0b1a' : '#f5f0ff';
        ctx.fillRect(0, 0, W, H);

        const xs = Grapher.niceStep((S.xMax - S.xMin) / 10);
        const ys = Grapher.niceStep((S.yMax - S.yMin) / 10);

        ctx.strokeStyle = dk ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)';
        ctx.lineWidth = 0.7;
        for (let x = Math.ceil(S.xMin / xs) * xs; x <= S.xMax; x += xs) {
            const { cx } = Grapher.toCanvas(x, 0);
            ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();
        }
        for (let y = Math.ceil(S.yMin / ys) * ys; y <= S.yMax; y += ys) {
            const { cy } = Grapher.toCanvas(0, y);
            ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
        }

        const { cx: ox } = Grapher.toCanvas(0, 0);
        const { cy: oy } = Grapher.toCanvas(0, 0);
        ctx.strokeStyle = dk ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.2)';
        ctx.lineWidth = 1.3;
        if (oy >= 0 && oy <= H) { ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke(); }
        if (ox >= 0 && ox <= W) { ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke(); }

        ctx.fillStyle = dk ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.3)';
        ctx.font = '9px Inter';
        for (let x = Math.ceil(S.xMin / xs) * xs; x <= S.xMax; x += xs) {
            if (Math.abs(x) < xs * 0.01) continue;
            const { cx } = Grapher.toCanvas(x, 0);
            ctx.textAlign = 'center';
            ctx.fillText(parseFloat(x.toFixed(6)), cx, Math.max(10, Math.min(H - 2, oy + 12)));
        }
        for (let y = Math.ceil(S.yMin / ys) * ys; y <= S.yMax; y += ys) {
            if (Math.abs(y) < ys * 0.01) continue;
            const { cy } = Grapher.toCanvas(0, y);
            ctx.textAlign = 'right';
            ctx.fillText(parseFloat(y.toFixed(6)), Math.max(22, Math.min(W - 3, ox - 3)), cy + 3);
        }
    },

    plotFunction(expr, ci) {
        const S = Grapher.state;
        const ctx = S.ctx;
        const steps = Math.max(S.W * 3, 1200);
        const dx = (S.xMax - S.xMin) / steps;

        ctx.strokeStyle = Grapher.COLORS[ci % Grapher.COLORS.length];
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = Grapher.COLORS[ci % Grapher.COLORS.length];
        ctx.shadowBlur = 2;
        ctx.beginPath();

        let first = true, pY = null;
        for (let i = 0; i <= steps; i++) {
            const x = S.xMin + i * dx;
            const y = Parser.safeEval(expr, x);
            if (!isFinite(y) || isNaN(y)) { first = true; pY = null; continue; }
            if (pY !== null && Math.abs(y - pY) > (S.yMax - S.yMin) * 3) first = true;
            const { cx, cy } = Grapher.toCanvas(x, y);
            if (cy > -80 && cy < S.H + 80) {
                if (first) { ctx.moveTo(cx, cy); first = false; }
                else ctx.lineTo(cx, cy);
            } else first = true;
            pY = y;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    },

    findRoots(expr) {
        const S = Grapher.state;
        const roots = [];
        const steps = 8000;
        const dx = (S.xMax - S.xMin) / steps;
        let pY = null, pX = null;
        for (let i = 0; i <= steps; i++) {
            const x = S.xMin + i * dx;
            const y = Parser.safeEval(expr, x);
            if (!isFinite(y)) { pY = null; continue; }
            if (pY !== null && pY * y < 0 && Math.abs(y - pY) < 50) {
                let root = pX - pY * (x - pX) / (y - pY);
                for (let j = 0; j < 20; j++) {
                    const fy = Parser.safeEval(expr, root);
                    const fd = (Parser.safeEval(expr, root + 1e-7) - fy) / 1e-7;
                    if (Math.abs(fd) < 1e-15) break;
                    const nxt = root - fy / fd;
                    if (Math.abs(nxt - root) < 1e-10) { root = nxt; break; }
                    root = nxt;
                }
                root = Math.round(root * 1e5) / 1e5;
                if (!roots.some(r => Math.abs(r - root) < 0.001)) roots.push(root);
            }
            pY = y; pX = x;
        }
        return roots.sort((a, b) => a - b);
    },

    findMinMax(expr) {
        const S = Grapher.state;
        let mn = Infinity, mx = -Infinity, mnX = 0, mxX = 0;
        for (let i = 0; i <= 4000; i++) {
            const x = S.xMin + i * (S.xMax - S.xMin) / 4000;
            const y = Parser.safeEval(expr, x);
            if (!isFinite(y)) continue;
            if (y < mn) { mn = y; mnX = x; }
            if (y > mx) { mx = y; mxX = x; }
        }
        return {
            min: { x: Parser.R4(mnX), y: Parser.R4(mn) },
            max: { x: Parser.R4(mxX), y: Parser.R4(mx) }
        };
    },

    drawDot(x, y, color, label) {
        const S = Grapher.state;
        const ctx = S.ctx;
        const { cx, cy } = Grapher.toCanvas(x, y);
        if (cx < -8 || cx > S.W + 8 || cy < -8 || cy > S.H + 8) return;
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (label) {
            ctx.fillStyle = color;
            ctx.font = 'bold 8px Inter';
            ctx.textAlign = 'left';
            ctx.fillText(label, cx + 6, cy - 4);
        }
    },

    draw() {
        const inputs = document.querySelectorAll('.gfin');
        const exprs = [];
        inputs.forEach(i => { if (i.value.trim()) exprs.push(i.value.trim()); });
        if (!exprs.length) {
            document.getElementById('r-graph').innerHTML = Parser.E('Enter at least one function!');
            return;
        }
        Grapher.state.exprs = exprs;
        Grapher.init();
        Grapher.drawBackground();
        exprs.forEach((e, i) => Grapher.plotFunction(e, i));
        exprs.forEach((e, i) => {
            const c = Grapher.COLORS[i % Grapher.COLORS.length];
            const yI = Parser.safeEval(e, 0);
            if (isFinite(yI)) Grapher.drawDot(0, yI, c, `(0,${Parser.R4(yI)})`);
            Grapher.findRoots(e).forEach(rx => Grapher.drawDot(rx, 0, c, `(${Parser.R4(rx)},0)`));
        });

        const e0 = exprs[0];
        const roots = Grapher.findRoots(e0);
        const yI = Parser.safeEval(e0, 0);
        const { min, max } = Grapher.findMinMax(e0);

        let h = `<div class="rc"><div class="ab"><div class="al">📈 Analysis</div><div class="av">y = ${e0}</div></div>
            <div class="sg">
                <div class="sc"><div class="scl">🎯 Roots</div><div class="scv">${roots.length ? roots.map(r => `x=${r}`).join(', ') : 'None in range'}</div></div>
                <div class="sc"><div class="scl">📍 Y-intercept</div><div class="scv">${isFinite(yI) ? `(0, ${Parser.R4(yI)})` : 'Undefined'}</div></div>
                <div class="sc"><div class="scl">📉 Min</div><div class="scv">y=${min.y} at x=${min.x}</div></div>
                <div class="sc"><div class="scl">📈 Max</div><div class="scv">y=${max.y} at x=${max.x}</div></div>
            </div>
            <div class="shx">📝 What this tells us:</div>`;
        [
            { m: `Function: y = ${e0}`, w: 'The graphed function. Each point (x, y) satisfies this equation.' },
            { m: `Roots (x-intercepts): ${roots.length ? roots.join(', ') : 'None found'}`, w: 'Roots are where the graph crosses the x-axis (y=0). These are the solutions to the equation f(x)=0!' },
            { m: `Y-intercept: ${isFinite(yI) ? Parser.R4(yI) : 'undefined'}`, w: 'Where the graph crosses the y-axis. Found by plugging in x=0.' },
            { m: `Min: y=${min.y} at x=${min.x}, Max: y=${max.y} at x=${max.x}`, w: 'Lowest and highest points in the visible range.' }
        ].forEach((s, i) => h += `<div class="step"><div class="sn2">${i + 1}</div><div class="sb2"><div class="sm">${s.m}</div><div class="sw">${s.w}</div></div></div>`);
        h += '</div>';
        document.getElementById('r-graph').innerHTML = h;
        History.save('Graph', e0, 'plotted');
    },

    addFn() {
        const list = document.getElementById('gfl');
        const n = list.children.length;
        if (n >= 6) return;
        const ci = n % Grapher.COLORS.length;
        const row = document.createElement('div');
        row.className = 'gfr';
        row.innerHTML = `<span class="gfd" style="background:${Grapher.COLORS[ci]}"></span><span>y =</span><input class="gi gfin" placeholder="e.g. cos(x)"><button class="gfx" onclick="Grapher.removeFn(this)">✕</button>`;
        list.appendChild(row);
    },

    removeFn(btn) {
        const list = document.getElementById('gfl');
        if (list.children.length <= 1) return;
        btn.closest('.gfr').remove();
    },

    quick(expr) {
        const f = document.querySelector('.gfin');
        if (f) { f.value = expr; Grapher.draw(); }
    },

    zoom(factor) {
        const S = Grapher.state;
        const cx = (S.xMin + S.xMax) / 2;
        const cy = (S.yMin + S.yMax) / 2;
        const xR = (S.xMax - S.xMin) * factor / 2;
        const yR = (S.yMax - S.yMin) * factor / 2;
        S.xMin = cx - xR; S.xMax = cx + xR;
        S.yMin = cy - yR; S.yMax = cy + yR;
        if (S.exprs.length) {
            Grapher.drawBackground();
            S.exprs.forEach((e, i) => Grapher.plotFunction(e, i));
        } else Grapher.drawBackground();
    },

    reset() {
        const S = Grapher.state;
        S.xMin = -10; S.xMax = 10;
        S.yMin = -10; S.yMax = 10;
        if (S.exprs.length) {
            Grapher.drawBackground();
            S.exprs.forEach((e, i) => Grapher.plotFunction(e, i));
        } else Grapher.drawBackground();
    }
};