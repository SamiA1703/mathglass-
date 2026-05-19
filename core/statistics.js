const Stats = {

    samples: {
        test: '45,67,78,82,85,88,90,92,95,98,72,65,55,88,76',
        ages: '22,25,27,28,30,32,35,38,40,42,45,48,52,55,60',
        dice: '3,5,2,6,1,4,3,6,2,5,4,1,6,3,4,2,5,3,6,1'
    },

    loadSample(key) {
        $('sdt').value = Stats.samples[key];
        Stats.descriptive();
    },

    descriptive() {
        const data = Parser.parseNums($('sdt').value);
        if (data.length < 2) {
            $('r-st1').innerHTML = Parser.E('Enter at least 2 numbers!');
            return;
        }

        const n = data.length;
        const sorted = [...data].sort((a, b) => a - b);
        const sum = data.reduce((a, b) => a + b, 0);
        const mean = sum / n;
        const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];

        const freq = {};
        data.forEach(x => freq[x] = (freq[x] || 0) + 1);
        const maxF = Math.max(...Object.values(freq));
        const mode = Object.keys(freq).filter(k => freq[k] === maxF).map(Number);

        const variance = data.reduce((s, x) => s + (x - mean) ** 2, 0) / n;
        const std = Math.sqrt(variance);
        const sampleVar = data.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1);
        const sampleStd = Math.sqrt(sampleVar);

        const range = sorted[n - 1] - sorted[0];
        const q1i = (n - 1) * 0.25, q3i = (n - 1) * 0.75;
        const q1 = sorted[Math.floor(q1i)] + (q1i % 1) * (sorted[Math.ceil(q1i)] - sorted[Math.floor(q1i)]);
        const q3 = sorted[Math.floor(q3i)] + (q3i % 1) * (sorted[Math.ceil(q3i)] - sorted[Math.floor(q3i)]);
        const iqr = q3 - q1;
        const lF = q1 - 1.5 * iqr, uF = q3 + 1.5 * iqr;
        const outliers = data.filter(x => x < lF || x > uF);

        let h = `<div class="rc"><div class="ab"><div class="al">📊 ${n} values analyzed</div><div class="av">μ=${Parser.R4(mean)} | Med=${Parser.R4(median)} | σ=${Parser.R4(std)}</div></div>
            <div class="sg">
                <div class="sc"><div class="scl">Count</div><div class="scv">${n}</div></div>
                <div class="sc"><div class="scl">Sum</div><div class="scv">${Parser.R4(sum)}</div></div>
                <div class="sc"><div class="scl">Mean μ</div><div class="scv">${Parser.R4(mean)}</div></div>
                <div class="sc"><div class="scl">Median</div><div class="scv">${Parser.R4(median)}</div></div>
                <div class="sc"><div class="scl">Mode</div><div class="scv">${mode.join(', ')}</div></div>
                <div class="sc"><div class="scl">Std Dev σ</div><div class="scv">${Parser.R4(std)}</div></div>
                <div class="sc"><div class="scl">Sample Std s</div><div class="scv">${Parser.R4(sampleStd)}</div></div>
                <div class="sc"><div class="scl">Variance</div><div class="scv">${Parser.R4(variance)}</div></div>
                <div class="sc"><div class="scl">Min</div><div class="scv">${sorted[0]}</div></div>
                <div class="sc"><div class="scl">Max</div><div class="scv">${sorted[n - 1]}</div></div>
                <div class="sc"><div class="scl">Range</div><div class="scv">${Parser.R4(range)}</div></div>
                <div class="sc"><div class="scl">Q1 (25%)</div><div class="scv">${Parser.R4(q1)}</div></div>
                <div class="sc"><div class="scl">Q3 (75%)</div><div class="scv">${Parser.R4(q3)}</div></div>
                <div class="sc"><div class="scl">IQR</div><div class="scv">${Parser.R4(iqr)}</div></div>
                <div class="sc"><div class="scl">Outliers</div><div class="scv">${outliers.length ? outliers.join(', ') : 'None'}</div></div>
            </div>
            <div class="shx">📝 Step-by-Step Explanation:</div>`;

        const steps = [
            { m: `Sorted data: [${sorted.join(', ')}]`, w: `${n} data points sorted. Sorting helps find median, quartiles, and outliers.` },
            { m: `Mean = ${Parser.R4(sum)} ÷ ${n} = ${Parser.R4(mean)}`, w: 'Mean (average) is the "balance point" of the data. Sum everything, divide by count.' },
            { m: `Median = ${Parser.R4(median)}`, w: 'The middle value when sorted. Less affected by outliers than mean — more "robust".' },
            { m: `Mode = ${mode.join(', ')}`, w: 'The most frequently occurring value(s). A dataset can have one, multiple, or no mode.' },
            { m: `Variance = Σ(x−μ)²/n = ${Parser.R4(variance)}, Std Dev = √Variance = ${Parser.R4(std)}`, w: 'Variance measures spread by squaring differences. Std Dev brings it back to original units.' },
            { m: `Q1 = ${Parser.R4(q1)}, Q3 = ${Parser.R4(q3)}, IQR = ${Parser.R4(iqr)}`, w: 'Quartiles divide data into 4 equal parts. IQR = spread of the middle 50%.' },
            { m: `Outliers (1.5×IQR rule): ${outliers.length ? outliers.join(', ') : 'None detected'}`, w: "Values outside [Q1−1.5×IQR, Q3+1.5×IQR] are outliers (Tukey's rule)." }
        ];

        steps.forEach((s, i) => h += `<div class="step"><div class="sn2">${i + 1}</div><div class="sb2"><div class="sm">${s.m}</div><div class="sw">${s.w}</div></div></div>`);
        h += '</div>';
        $('r-st1').innerHTML = h;

        Stats.drawBarChart(sorted, mean);
        Stats.drawBoxPlot(sorted, q1, median, q3, sorted[0], sorted[n - 1], outliers);
        History.save('Stats', `${n} values`, `μ=${Parser.R4(mean)}`);
    },

    drawBarChart(data, mean) {
        const cv = $('scv');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        const dk = !document.body.classList.contains('light');
        const pad = { t: 26, r: 14, b: 40, l: 40 };
        const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dk ? '#0d0b1a' : '#f8f6ff';
        ctx.fillRect(0, 0, W, H);

        const nB = Math.max(5, Math.ceil(Math.log2(data.length) + 1));
        const mn = data[0], mx = data[data.length - 1];
        const bW = (mx - mn) / nB || 1;
        const bins = Array(nB).fill(0);
        data.forEach(v => {
            let i = Math.floor((v - mn) / bW);
            if (i >= nB) i = nB - 1;
            bins[i]++;
        });
        const maxB = Math.max(...bins);
        const barW = cW / nB;

        bins.forEach((c, i) => {
            const x = pad.l + i * barW;
            const bH = (c / maxB) * cH;
            const y = pad.t + cH - bH;
            const g = ctx.createLinearGradient(x, y, x, pad.t + cH);
            g.addColorStop(0, '#6366f1');
            g.addColorStop(1, '#ec4899');
            ctx.fillStyle = g;
            ctx.fillRect(x + 1, y, barW - 2, bH);
            if (c > 0 && bH > 12) {
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 8px Inter';
                ctx.textAlign = 'center';
                ctx.fillText(c, x + barW / 2, y + 10);
            }
            ctx.fillStyle = dk ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.4)';
            ctx.font = '8px Inter';
            ctx.fillText(Parser.R4(mn + i * bW), x + barW / 2, pad.t + cH + 12);
        });

        if (mx > mn) {
            const meanX = pad.l + ((mean - mn) / (mx - mn)) * cW;
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(meanX, pad.t);
            ctx.lineTo(meanX, pad.t + cH);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#f43f5e';
            ctx.font = 'bold 9px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`μ=${Parser.R4(mean)}`, meanX, pad.t - 4);
        }
    },

    drawBoxPlot(sorted, q1, med, q3, mn, mx, outliers) {
        const cv = $('bxcv');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        const dk = !document.body.classList.contains('light');
        const pad = { t: 24, r: 24, b: 32, l: 40 };
        const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;
        const mid = pad.t + cH / 2;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dk ? '#0d0b1a' : '#f8f6ff';
        ctx.fillRect(0, 0, W, H);

        const rng = mx - mn, pd2 = rng * 0.1;
        const dMn = mn - pd2, dMx = mx + pd2;
        const sc = cW / (dMx - dMn);
        const tX = v => pad.l + (v - dMn) * sc;

        ctx.strokeStyle = dk ? '#a78bfa' : '#6366f1';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tX(mn), mid); ctx.lineTo(tX(q1), mid); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tX(q3), mid); ctx.lineTo(tX(mx), mid); ctx.stroke();
        [mn, mx].forEach(v => { ctx.beginPath(); ctx.moveTo(tX(v), mid - 10); ctx.lineTo(tX(v), mid + 10); ctx.stroke(); });

        const bH = cH * 0.45;
        const g = ctx.createLinearGradient(tX(q1), 0, tX(q3), 0);
        g.addColorStop(0, 'rgba(99,102,241,.25)');
        g.addColorStop(1, 'rgba(236,72,153,.25)');
        ctx.fillStyle = g;
        ctx.fillRect(tX(q1), mid - bH / 2, tX(q3) - tX(q1), bH);
        ctx.strokeRect(tX(q1), mid - bH / 2, tX(q3) - tX(q1), bH);

        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tX(med), mid - bH / 2);
        ctx.lineTo(tX(med), mid + bH / 2);
        ctx.stroke();

        outliers.forEach(v => {
            ctx.beginPath();
            ctx.arc(tX(v), mid, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#f43f5e';
            ctx.fill();
        });

        [{ v: mn, l: 'Min' }, { v: q1, l: 'Q1' }, { v: med, l: 'Med' }, { v: q3, l: 'Q3' }, { v: mx, l: 'Max' }].forEach(({ v, l }) => {
            ctx.fillStyle = dk ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.55)';
            ctx.font = '8px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`${l}: ${Parser.R4(v)}`, tX(v), mid + bH / 2 + 12);
        });
    },

    nCr() {
        const n = parseInt(V('prn')), r = parseInt(V('prr'));
        if (isNaN(n) || isNaN(r) || r > n || r < 0) {
            $('r-pr1').innerHTML = Parser.E('Need n ≥ r ≥ 0!');
            return;
        }
        const res = Parser.comb(n, r);
        $('r-pr1').innerHTML = Parser.B(`C(${n},${r}) = ${res.toLocaleString()}`, 'Combination:', [
            { m: `C(${n},${r}) = ${n}! / (${r}! × ${n - r}!)`, w: 'Combinations: choosing r items from n where ORDER DOES NOT MATTER. "How many ways to pick a committee?"' },
            { m: `= ${res.toLocaleString()}`, w: `${res.toLocaleString()} different selections possible.` }
        ]);
        History.save('Stats', `C(${n},${r})`, res.toLocaleString());
    },

    nPr() {
        const n = parseInt(V('prn')), r = parseInt(V('prr'));
        if (isNaN(n) || isNaN(r) || r > n || r < 0) {
            $('r-pr1').innerHTML = Parser.E('Need n ≥ r ≥ 0!');
            return;
        }
        const res = Parser.perm(n, r);
        $('r-pr1').innerHTML = Parser.B(`P(${n},${r}) = ${res.toLocaleString()}`, 'Permutation:', [
            { m: `P(${n},${r}) = ${n}! / (${n - r})!`, w: 'Permutations: arranging r items from n where ORDER MATTERS. "How many ways to assign 1st, 2nd, 3rd place?"' },
            { m: `= ${res.toLocaleString()}`, w: `${res.toLocaleString()} different arrangements.` }
        ]);
        History.save('Stats', `P(${n},${r})`, res.toLocaleString());
    },

    binomial() {
        const n = parseInt(V('bnn')), k = parseInt(V('bkk')), p = parseFloat(V('bpp'));
        if (isNaN(n) || isNaN(k) || isNaN(p) || p < 0 || p > 1 || k > n || k < 0) {
            $('r-pr2').innerHTML = Parser.E('Check: 0 ≤ k ≤ n, 0 ≤ p ≤ 1');
            return;
        }
        const q = 1 - p;
        const C = Parser.comb(n, k);
        const prob = C * Math.pow(p, k) * Math.pow(q, n - k);
        let cumL = 0;
        for (let i = 0; i <= k; i++) cumL += Parser.comb(n, i) * Math.pow(p, i) * Math.pow(q, n - i);

        $('r-pr2').innerHTML = Parser.B(`P(X=${k}) = ${Parser.R4(prob)} (${Parser.R4(prob * 100)}%)`, 'Binomial Probability:', [
            { m: `X ~ Binomial(n=${n}, p=${p})`, w: 'Binomial distribution: n independent trials, each with probability p of success.' },
            { m: `P(X=${k}) = C(${n},${k}) × ${p}^${k} × ${Parser.R4(q)}^${n - k}`, w: 'Formula combines: ways to get k successes × probability of that sequence.' },
            { m: `= ${C.toLocaleString()} × ${Parser.R4(Math.pow(p, k))} × ${Parser.R4(Math.pow(q, n - k))} = ${Parser.R4(prob)}`, w: 'Plug in the values.' },
            { m: `P(X ≤ ${k}) = ${Parser.R4(cumL)} (cumulative)`, w: 'The probability of getting AT MOST k successes.' },
            { m: `Mean = np = ${Parser.R4(n * p)}, Std = √(npq) = ${Parser.R4(Math.sqrt(n * p * q))}`, w: 'Expected value and spread of the distribution.' }
        ]);

        Stats.drawBinomChart(n, p, k);
        History.save('Stats', `Binom(${n},${k},${p})`, Parser.R4(prob).toString());
    },

    drawBinomChart(n, p, k) {
        const cv = $('bncv');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        const dk = !document.body.classList.contains('light');
        const pad = { t: 24, r: 14, b: 32, l: 40 };
        const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dk ? '#0d0b1a' : '#f8f6ff';
        ctx.fillRect(0, 0, W, H);

        const q = 1 - p;
        const probs = [];
        for (let i = 0; i <= n; i++) probs.push(Parser.comb(n, i) * Math.pow(p, i) * Math.pow(q, n - i));
        const maxP = Math.max(...probs);
        const barW = cW / (n + 1);

        probs.forEach((pr, i) => {
            const x = pad.l + i * barW;
            const bH = (pr / maxP) * cH;
            const y = pad.t + cH - bH;
            ctx.fillStyle = i === k ? '#ec4899' : i < k ? 'rgba(99,102,241,.5)' : 'rgba(99,102,241,.2)';
            ctx.fillRect(x + 1, y, barW - 2, bH);
        });
    },

    basicProb() {
        const f = V('pfa'), t = V('pfb');
        if (isNaN(f) || isNaN(t) || t <= 0 || f > t) {
            $('r-pr3').innerHTML = Parser.E('Check inputs! Favorable ≤ Total');
            return;
        }
        const p = f / t;
        $('r-pr3').innerHTML = Parser.B(`P = ${Parser.R4(p)} (${Parser.R4(p * 100)}%)`, 'Probability:', [
            { m: `P = favorable / total = ${f} / ${t} = ${Parser.R4(p)}`, w: 'Basic probability: count favorable outcomes divided by total possible outcomes.' },
            { m: `P(not happening) = 1 − ${Parser.R4(p)} = ${Parser.R4(1 - p)}`, w: "Complement rule: P(A') = 1 − P(A). The probability of the event NOT happening." }
        ]);
        History.save('Stats', `${f}/${t}`, `${Parser.R4(p * 100)}%`);
    },

    regression() {
        const xs = Parser.parseNums($('rgx').value);
        const ys = Parser.parseNums($('rgy').value);
        if (xs.length < 2 || ys.length < 2 || xs.length !== ys.length) {
            $('r-st3').innerHTML = Parser.E('Same count, at least 2 points!');
            return;
        }
        const n = xs.length;
        const sX = xs.reduce((a, b) => a + b, 0);
        const sY = ys.reduce((a, b) => a + b, 0);
        const sXY = xs.reduce((s, x, i) => s + x * ys[i], 0);
        const sX2 = xs.reduce((s, x) => s + x * x, 0);
        const det = n * sX2 - sX * sX;
        if (Math.abs(det) < 1e-10) {
            $('r-st3').innerHTML = Parser.E('All x values are the same!');
            return;
        }
        const m = (n * sXY - sX * sY) / det;
        const b = (sY - m * sX) / n;
        const mY = sY / n;
        const ssTot = ys.reduce((s, y) => s + (y - mY) ** 2, 0);
        const ssRes = ys.reduce((s, y, i) => s + (y - (m * xs[i] + b)) ** 2, 0);
        const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
        const rc = Math.sqrt(Math.abs(r2)) * Math.sign(m);

        $('r-st3').innerHTML = Parser.B(`y = ${Parser.R4(m)}x + ${Parser.R4(b)} | R² = ${Parser.R4(r2)}`, 'Linear Regression:', [
            { m: `Slope m = ${Parser.R4(m)}`, w: 'Slope tells us: for each 1-unit increase in x, y changes by m units.' },
            { m: `Intercept b = ${Parser.R4(b)}`, w: 'The y-value when x = 0. Where the line crosses the y-axis.' },
            { m: `Equation: y = ${Parser.R4(m)}x + ${Parser.R4(b)}`, w: 'The best-fit line, found using least squares method.' },
            { m: `R² = ${Parser.R4(r2)} (${Parser.R4(r2 * 100)}% of variation explained)`, w: 'R² ranges 0 to 1. Closer to 1 = better fit. Shows what fraction of y\'s variation is explained by x.' },
            { m: `Correlation r = ${Parser.R4(rc)} → ${Math.abs(rc) > 0.8 ? 'Strong' : Math.abs(rc) > 0.5 ? 'Moderate' : 'Weak'} ${rc > 0 ? 'positive' : 'negative'} correlation`, w: 'Correlation coefficient r shows direction and strength of the linear relationship.' }
        ]);

        Stats.drawRegChart(xs, ys, m, b);
        History.save('Stats', `Regression ${n}pts`, `y=${Parser.R4(m)}x+${Parser.R4(b)}`);
    },

    drawRegChart(xs, ys, m, b) {
        const cv = $('rcv');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        const dk = !document.body.classList.contains('light');
        const pad = { t: 28, r: 24, b: 40, l: 48 };
        const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dk ? '#0d0b1a' : '#f8f6ff';
        ctx.fillRect(0, 0, W, H);

        const xMn = Math.min(...xs), xMx = Math.max(...xs);
        const yMn = Math.min(...ys), yMx = Math.max(...ys);
        const xR = xMx - xMn || 1, yR = yMx - yMn || 1;
        const xP = xR * 0.15, yP = yR * 0.2;
        const xLo = xMn - xP, xHi = xMx + xP;
        const yLo = yMn - yP, yHi = yMx + yP;
        const pX = x => pad.l + ((x - xLo) / (xHi - xLo)) * cW;
        const pY = y => pad.t + cH - ((y - yLo) / (yHi - yLo)) * cH;

        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pX(xLo), pY(m * xLo + b));
        ctx.lineTo(pX(xHi), pY(m * xHi + b));
        ctx.stroke();

        xs.forEach((x, i) => {
            ctx.beginPath();
            ctx.arc(pX(x), pY(ys[i]), 5, 0, Math.PI * 2);
            ctx.fillStyle = '#6366f1';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    },

    zScore() {
        const x = V('zx'), mean = V('zmm'), std = V('zss');
        if (isNaN(x) || isNaN(mean) || isNaN(std) || std <= 0) {
            $('r-st4').innerHTML = Parser.E('Fill all fields! σ > 0');
            return;
        }
        const z = (x - mean) / std;
        const pL = Parser.R4(Parser.normalCDF(z) * 100);
        const pM = Parser.R4((1 - Parser.normalCDF(z)) * 100);
        const interp = Math.abs(z) < 1 ? 'Within 1σ (68% range) — quite typical.' :
            Math.abs(z) < 2 ? 'Within 2σ (95% range) — somewhat unusual.' :
                Math.abs(z) < 3 ? 'Within 3σ (99.7% range) — fairly rare!' :
                    'Beyond 3σ — extremely rare! (< 0.3% of data)';

        $('r-st4').innerHTML = Parser.B(`Z = ${Parser.R4(z)} | P(X<${x}) = ${pL}%`, 'Z-Score:', [
            { m: `Z = (x − μ) / σ = (${x} − ${mean}) / ${std} = ${Parser.R4(z)}`, w: 'Z-score tells how many standard deviations a value is from the mean. Positive = above, negative = below.' },
            { m: `P(X < ${x}) = ${pL}%`, w: `${pL}% of the data falls BELOW ${x} in a normal distribution.` },
            { m: `P(X > ${x}) = ${pM}%`, w: `${pM}% of the data falls ABOVE ${x}.` },
            { m: interp, w: 'The empirical rule: 68-95-99.7% of data falls within 1-2-3 standard deviations of the mean.' }
        ]);

        Stats.drawNormCurve(z);
        History.save('Stats', `Z x=${x}`, `Z=${Parser.R4(z)}`);
    },

    drawNormCurve(z) {
        const cv = $('ncv');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const W = cv.width, H = cv.height;
        const dk = !document.body.classList.contains('light');
        const pad = { t: 26, r: 26, b: 38, l: 34 };
        const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dk ? '#0d0b1a' : '#f8f6ff';
        ctx.fillRect(0, 0, W, H);

        const pdf = z => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
        const zX = v => pad.l + ((v + 4) / 8) * cW;
        const yC = v => pad.t + cH - (v / 0.42) * cH;

        ctx.beginPath();
        ctx.moveTo(zX(-4), pad.t + cH);
        for (let i = 0; i <= 400; i++) {
            const zV = -4 + i * 8 / 400;
            if (zV > z) break;
            ctx.lineTo(zX(zV), yC(pdf(zV)));
        }
        ctx.lineTo(zX(Math.min(z, 4)), pad.t + cH);
        ctx.closePath();
        ctx.fillStyle = 'rgba(236,72,153,.2)';
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i <= 400; i++) {
            const zV = -4 + i * 8 / 400;
            i === 0 ? ctx.moveTo(zX(zV), yC(pdf(zV))) : ctx.lineTo(zX(zV), yC(pdf(zV)));
        }
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const zCX = zX(Math.max(-4, Math.min(4, z)));
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 2]);
        ctx.beginPath();
        ctx.moveTo(zCX, pad.t);
        ctx.lineTo(zCX, pad.t + cH);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#ec4899';
        ctx.font = 'bold 9px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(`Z=${Parser.R4(z)}`, zCX, pad.t - 4);

        ctx.fillStyle = dk ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.4)';
        ctx.font = '8px Inter';
        [-3, -2, -1, 0, 1, 2, 3].forEach(v => {
            ctx.fillText(v === 0 ? 'μ' : `${v > 0 ? '+' : ''}${v}σ`, zX(v), pad.t + cH + 12);
        });
    }
};