document.querySelectorAll('.tb').forEach(t => {
    t.addEventListener('click', () => {
        document.querySelectorAll('.tb').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        document.querySelectorAll('.pnl').forEach(p => p.classList.remove('on'));
        const p = document.getElementById('p-' + t.dataset.t);
        if (p) {
            p.classList.add('on');
            p.style.animation = 'none';
            p.offsetHeight;
            p.style.animation = '';
        }
        if (t.dataset.t === 'geo') geoFields();
        if (t.dataset.t === 'matrix') Matrix.init();
        if (t.dataset.t === 'conv') Converter.init();
    });
});
function swSub(btn, prefix, id) {
    const nav = btn.closest('.sn');
    const parent = nav.parentElement;
    parent.querySelectorAll(':scope > .sp').forEach(s => {
        if (s.id && s.id.startsWith(prefix + '-')) s.classList.add('hd');
    });
    const target = document.getElementById(prefix + '-' + id);
    if (target) target.classList.remove('hd');
    nav.querySelectorAll('.sb').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
}

function bi(c) {
    const i = $('bx');
    i.value += c;
    i.focus();
}

function calcBasic() {
    const raw = $('bx').value.trim();
    if (!raw) {
        $('r-basic').innerHTML = Parser.E('Enter an expression!');
        return;
    }
    let expr = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**')
        .replace(/√\(([^)]+)\)/g, 'Math.sqrt($1)')
        .replace(/√(\d+\.?\d*)/g, 'Math.sqrt($1)');
    let steps = [{ m: `Expression: ${raw}`, w: "Let's evaluate this step by step." }];

    try {
        const pm = raw.match(/([\d.]+)\s*%\s*of\s*([\d.]+)/i);
        if (pm) {
            const p = parseFloat(pm[1]), n = parseFloat(pm[2]);
            const r = (p / 100) * n;
            $('r-basic').innerHTML = Parser.B(Parser.R(r), `${p}% of ${n} =`, [
                { m: `${p}% means ${p} per hundred = ${p / 100}`, w: 'Percent literally means "per cent" (per hundred). Divide by 100 to convert to decimal.' },
                { m: `${p / 100} × ${n} = ${Parser.R(r)}`, w: '"Of" in math ALWAYS means multiply.' }
            ]);
            History.save('Basic', raw, Parser.R(r).toString());
            return;
        }

        if (raw.includes('!')) {
            const fm = raw.match(/(\d+)!/);
            if (fm) {
                const fn = parseInt(fm[1]);
                const fr = Parser.fact(fn);
                expr = expr.replace(/(\d+)!/g, m => Parser.fact(parseInt(m)));
                steps.push({ m: `${fn}! = ${fn} × ${fn - 1} × ... × 1 = ${fr}`, w: `Factorial means multiplying all positive integers from ${fn} down to 1.` });
            }
        }

        const result = Parser.evalFull(expr);
        if (!isFinite(result) || isNaN(result)) {
            $('r-basic').innerHTML = Parser.E("Can't compute — check for division by zero or invalid operations!");
            return;
        }
        steps.push({ m: `= ${Parser.R(result)}`, w: 'Calculated using PEMDAS order: Parentheses → Exponents → Multiplication/Division → Addition/Subtraction.' });
        $('r-basic').innerHTML = Parser.B(Parser.R(result), `${raw} =`, steps);
        History.save('Basic', raw, Parser.R(result).toString());
    } catch {
        $('r-basic').innerHTML = Parser.E("Invalid expression! Check your syntax 🤔");
    }
}

$('bx')?.addEventListener('keypress', e => {
    if (e.key === 'Enter') calcBasic();
});

function solveFraction() {
    const n1 = parseInt($('fn1').value), d1 = parseInt($('fd1').value);
    const n2 = parseInt($('fn2').value), d2 = parseInt($('fd2').value);
    const op = $('fop').value;
    if ([n1, d1, n2, d2].some(isNaN) || d1 === 0 || d2 === 0) {
        $('r-frac').innerHTML = Parser.E('Fill all fields! Denominator ≠ 0');
        return;
    }
    let rn, rd;
    let steps = [{ m: `${n1}/${d1} ${op} ${n2}/${d2}`, w: "Let's solve this fraction step by step." }];

    if (op === '+' || op === '-') {
        const l = Parser.lcm(d1, d2);
        const m1 = l / d1, m2 = l / d2;
        const nn1 = n1 * m1, nn2 = n2 * m2;
        steps.push({ m: `LCD of ${d1} and ${d2} = ${l}`, w: `To ${op === '+' ? 'add' : 'subtract'} fractions, they need the SAME denominator (LCD = Least Common Denominator).` });
        steps.push({ m: `${n1}/${d1} = ${nn1}/${l} (×${m1}) and ${n2}/${d2} = ${nn2}/${l} (×${m2})`, w: 'Multiply numerator AND denominator by the same number to keep the fraction value unchanged.' });
        rn = op === '+' ? nn1 + nn2 : nn1 - nn2;
        rd = l;
        steps.push({ m: `${nn1} ${op} ${nn2} = ${rn} → ${rn}/${rd}`, w: `${op === '+' ? 'Add' : 'Subtract'} numerators. Denominator stays the same!` });
    } else if (op === '*') {
        rn = n1 * n2; rd = d1 * d2;
        steps.push({ m: `(${n1}×${n2}) / (${d1}×${d2}) = ${rn}/${rd}`, w: 'For multiplication: multiply numerators together, multiply denominators together.' });
    } else {
        steps.push({ m: `Keep-Change-Flip: ${n1}/${d1} × ${d2}/${n2}`, w: 'Division rule: Keep first fraction, Change ÷ to ×, Flip second fraction.' });
        rn = n1 * d2; rd = d1 * n2;
        steps.push({ m: `= (${n1}×${d2}) / (${d1}×${n2}) = ${rn}/${rd}`, w: 'Now multiply across.' });
    }

    const g = Parser.gcd(Math.abs(rn), Math.abs(rd));
    if (g > 1) {
        rn /= g; rd /= g;
        steps.push({ m: `Simplify by GCD ${g}: ${rn}/${rd}`, w: `Both top and bottom are divisible by ${g}. Always simplify to lowest terms!` });
    }
    if (rd < 0) { rn = -rn; rd = -rd; }
    const disp = rd === 1 ? `${rn}` : `${rn}/${rd}`;
    steps.push({ m: `= ${disp} (decimal: ${Parser.R4(rn / rd)})`, w: 'Final answer in both fraction and decimal form.' });
    $('r-frac').innerHTML = Parser.B(disp, 'Answer:', steps);
    History.save('Fractions', `${n1}/${d1}${op}${n2}/${d2}`, disp);
}

function geoFields() {
    const s = $('gsh').value, c = $('gfi');
    const cfg = {
        circle: `<div class="fl"><span>Radius:</span><input type="number" id="gr" class="si"></div>`,
        rectangle: `<div class="fl"><span>Length:</span><input type="number" id="gl" class="si"><span>Width:</span><input type="number" id="gw" class="si"></div>`,
        triangle: `<div class="fl"><span>Base:</span><input type="number" id="gb" class="si"><span>Height:</span><input type="number" id="gh" class="si"></div><div class="fl"><span>Sides (optional):</span><input type="number" id="gsa" class="si" placeholder="a"><input type="number" id="gsb" class="si" placeholder="b"><input type="number" id="gsc" class="si" placeholder="c"></div>`,
        sphere: `<div class="fl"><span>Radius:</span><input type="number" id="gr" class="si"></div>`,
        cylinder: `<div class="fl"><span>Radius:</span><input type="number" id="gr" class="si"><span>Height:</span><input type="number" id="gh" class="si"></div>`,
        cone: `<div class="fl"><span>Radius:</span><input type="number" id="gr" class="si"><span>Height:</span><input type="number" id="gh" class="si"></div>`,
        trapezoid: `<div class="fl"><span>Base₁:</span><input type="number" id="gb1" class="si"><span>Base₂:</span><input type="number" id="gb2" class="si"><span>Height:</span><input type="number" id="gh" class="si"></div>`,
        ellipse: `<div class="fl"><span>Semi-axis a:</span><input type="number" id="ga" class="si"><span>Semi-axis b:</span><input type="number" id="gbb" class="si"></div>`
    };
    c.innerHTML = cfg[s] || '';
}
document.addEventListener('DOMContentLoaded', geoFields);

function solveGeo() {
    const s = $('gsh').value;
    let st = [], ans = [];
    try {
        switch (s) {
            case 'circle': {
                const r = V('gr');
                if (isNaN(r) || r <= 0) { $('r-geo').innerHTML = Parser.E('Valid radius required!'); return; }
                const area = Math.PI * r * r, circ = 2 * Math.PI * r;
                st = [
                    { m: `Circle with radius r = ${r}`, w: 'A circle is the set of all points equidistant from the center.' },
                    { m: `Area = πr² = π × ${r}² = ${Parser.R4(area)}`, w: 'The area formula πr² comes from calculus — summing infinitely thin rings.' },
                    { m: `Circumference = 2πr = 2 × π × ${r} = ${Parser.R4(circ)}`, w: 'The distance all the way around the circle.' }
                ];
                ans = [`Area = ${Parser.R4(area)}`, `C = ${Parser.R4(circ)}`];
                break;
            }
            case 'rectangle': {
                const l = V('gl'), w = V('gw');
                if (isNaN(l) || isNaN(w)) { $('r-geo').innerHTML = Parser.E('Fill length & width!'); return; }
                const a = l * w, p = 2 * (l + w), d = Math.sqrt(l * l + w * w);
                st = [
                    { m: `Rectangle: ${l} × ${w}`, w: 'A quadrilateral with 4 right angles.' },
                    { m: `Area = L × W = ${l} × ${w} = ${a}`, w: 'Counts how many unit squares fit inside.' },
                    { m: `Perimeter = 2(L + W) = ${p}`, w: 'Total distance around all 4 sides.' },
                    { m: `Diagonal = √(L² + W²) = ${Parser.R4(d)}`, w: 'Pythagorean theorem — the diagonal forms a right triangle!' }
                ];
                ans = [`A=${a}`, `P=${p}`, `Diag=${Parser.R4(d)}`];
                break;
            }
            case 'triangle': {
                const b = V('gb'), h = V('gh');
                if (isNaN(b) || isNaN(h)) { $('r-geo').innerHTML = Parser.E('Base & height required!'); return; }
                const a = 0.5 * b * h;
                st = [{ m: `Area = ½ × ${b} × ${h} = ${a}`, w: 'A triangle is exactly half of a rectangle with the same base and height!' }];
                ans = [`Area = ${a}`];
                const sa = V('gsa'), sb = V('gsb'), sc = V('gsc');
                if (!isNaN(sa) && !isNaN(sb) && !isNaN(sc) && sa > 0 && sb > 0 && sc > 0) {
                    const p = sa + sb + sc, s2 = p / 2;
                    const ha = Math.sqrt(s2 * (s2 - sa) * (s2 - sb) * (s2 - sc));
                    st.push({ m: `Perimeter = ${sa} + ${sb} + ${sc} = ${p}`, w: 'Sum of all three sides.' });
                    st.push({ m: `Heron's Area = √(s(s-a)(s-b)(s-c)) where s = ${s2} → ${Parser.R4(ha)}`, w: "Heron's formula finds area from just the three sides — no height needed!" });
                    ans.push(`P=${p}`);
                }
                break;
            }
            case 'sphere': {
                const r = V('gr');
                if (isNaN(r)) { $('r-geo').innerHTML = Parser.E('Fill radius!'); return; }
                st = [
                    { m: `Surface Area = 4πr² = ${Parser.R4(4 * Math.PI * r * r)}`, w: 'A sphere surface = 4 times the area of its great circle. Archimedes proved this!' },
                    { m: `Volume = (4/3)πr³ = ${Parser.R4(4 / 3 * Math.PI * r ** 3)}`, w: 'Volume formula discovered by Archimedes — his greatest pride!' }
                ];
                ans = [`SA=${Parser.R4(4 * Math.PI * r * r)}`, `V=${Parser.R4(4 / 3 * Math.PI * r ** 3)}`];
                break;
            }
            case 'cylinder': {
                const r = V('gr'), h = V('gh');
                if (isNaN(r) || isNaN(h)) { $('r-geo').innerHTML = Parser.E('Fill r & h!'); return; }
                st = [
                    { m: `Volume = πr²h = ${Parser.R4(Math.PI * r * r * h)}`, w: 'Stack circles of area πr² up to height h.' },
                    { m: `Surface Area = 2πr(r+h) = ${Parser.R4(2 * Math.PI * r * (r + h))}`, w: 'Two circular ends + the curved side (which unrolls into a rectangle).' }
                ];
                ans = [`V=${Parser.R4(Math.PI * r * r * h)}`, `SA=${Parser.R4(2 * Math.PI * r * (r + h))}`];
                break;
            }
            case 'cone': {
                const r = V('gr'), h = V('gh');
                if (isNaN(r) || isNaN(h)) { $('r-geo').innerHTML = Parser.E('Fill r & h!'); return; }
                const sl = Math.sqrt(r * r + h * h);
                st = [
                    { m: `Slant height = √(r²+h²) = ${Parser.R4(sl)}`, w: 'Pythagorean theorem on the right triangle inside the cone.' },
                    { m: `Volume = (1/3)πr²h = ${Parser.R4(Math.PI * r * r * h / 3)}`, w: 'A cone holds exactly ⅓ of a cylinder with the same base and height!' },
                    { m: `Surface Area = πr(r+l) = ${Parser.R4(Math.PI * r * (r + sl))}`, w: 'Base circle + lateral surface (unfolds into a sector).' }
                ];
                ans = [`V=${Parser.R4(Math.PI * r * r * h / 3)}`, `SA=${Parser.R4(Math.PI * r * (r + sl))}`];
                break;
            }
            case 'trapezoid': {
                const b1 = V('gb1'), b2 = V('gb2'), h = V('gh');
                if ([b1, b2, h].some(isNaN)) { $('r-geo').innerHTML = Parser.E('Fill all fields!'); return; }
                const a = 0.5 * (b1 + b2) * h;
                st = [{ m: `Area = ½(b₁+b₂) × h = ½(${b1}+${b2}) × ${h} = ${a}`, w: 'Think of it as a rectangle with the AVERAGE of the two parallel sides as its width.' }];
                ans = [`Area = ${a}`];
                break;
            }
            case 'ellipse': {
                const a = V('ga'), b = V('gbb');
                if (isNaN(a) || isNaN(b)) { $('r-geo').innerHTML = Parser.E('Fill semi-axes!'); return; }
                const area = Math.PI * a * b;
                const circ = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
                st = [
                    { m: `Area = πab = π × ${a} × ${b} = ${Parser.R4(area)}`, w: 'Like a circle formula πr², but with two different semi-axes.' },
                    { m: `Circumference ≈ ${Parser.R4(circ)}`, w: "Ramanujan's approximation — there's no exact closed-form formula for ellipse circumference!" }
                ];
                ans = [`Area=${Parser.R4(area)}`, `C≈${Parser.R4(circ)}`];
                break;
            }
        }
        $('r-geo').innerHTML = Parser.B(ans.join(' | '), `📏 ${s}:`, st);
        History.save('Geometry', s, ans.join(', '));
    } catch {
        $('r-geo').innerHTML = Parser.E('Check inputs!');
    }
}

function pctOf() {
    const p = V('p1a'), n = V('p1b');
    if (isNaN(p) || isNaN(n)) { $('r-pc1').innerHTML = Parser.E('Fill both!'); return; }
    const r = Parser.R4((p / 100) * n);
    $('r-pc1').innerHTML = Parser.B(r, `${p}% of ${n} =`, [
        { m: `${p}% = ${p} ÷ 100 = ${p / 100}`, w: '"Percent" literally means "per hundred". Divide by 100 to convert to decimal.' },
        { m: `${p / 100} × ${n} = ${r}`, w: '"Of" in math ALWAYS means multiply.' }
    ]);
    History.save('Percent', `${p}% of ${n}`, r.toString());
}

function pctIs() {
    const a = V('p2a'), b = V('p2b');
    if (isNaN(a) || isNaN(b) || b === 0) { $('r-pc2').innerHTML = Parser.E('Fill both, whole ≠ 0!'); return; }
    const r = Parser.R4((a / b) * 100);
    $('r-pc2').innerHTML = Parser.B(`${r}%`, 'Answer:', [
        { m: `${a} ÷ ${b} = ${Parser.R4(a / b)}`, w: 'Divide the part by the whole to get the fraction.' },
        { m: `${Parser.R4(a / b)} × 100 = ${r}%`, w: 'Multiply by 100 to convert fraction to percentage.' }
    ]);
    History.save('Percent', `${a} is ?% of ${b}`, `${r}%`);
}

function pctChg() {
    const a = V('p3a'), b = V('p3b');
    if (isNaN(a) || isNaN(b) || a === 0) { $('r-pc3').innerHTML = Parser.E('Fill both, old ≠ 0!'); return; }
    const ch = b - a;
    const p = Parser.R4((ch / Math.abs(a)) * 100);
    const dir = ch >= 0 ? 'increase 📈' : 'decrease 📉';
    $('r-pc3').innerHTML = Parser.B(`${p}% ${dir}`, '% Change:', [
        { m: `Change = ${b} − ${a} = ${ch}`, w: ch >= 0 ? 'Positive change means increase.' : 'Negative change means decrease.' },
        { m: `% Change = (${ch} / |${a}|) × 100 = ${p}%`, w: 'We divide by the ORIGINAL value to see the change RELATIVE to where we started.' }
    ]);
    History.save('Percent', `${a} → ${b}`, `${p}%`);
}

function pctIncDec() {
    const v = V('p4a'), p = V('p4b'), op = $('p4op').value;
    if (isNaN(v) || isNaN(p)) { $('r-pc4').innerHTML = Parser.E('Fill both!'); return; }
    const r = op === 'i' ? Parser.R4(v * (1 + p / 100)) : Parser.R4(v * (1 - p / 100));
    $('r-pc4').innerHTML = Parser.B(r, `${op === 'i' ? 'Increase' : 'Decrease'} Result:`, [
        { m: `${v} × (1 ${op === 'i' ? '+' : '−'} ${p}/100) = ${v} × ${op === 'i' ? Parser.R4(1 + p / 100) : Parser.R4(1 - p / 100)} = ${r}`, w: `${op === 'i' ? 'Adding' : 'Subtracting'} ${p}% ${op === 'i' ? 'to' : 'from'} the original value.` }
    ]);
    History.save('Percent', `${v} ${op === 'i' ? '+' : '−'} ${p}%`, r.toString());
}

function pctTip() {
    const bill = V('p5a'), pct = V('p5b'), split = parseInt($('p5c').value) || 1;
    if (isNaN(bill) || isNaN(pct)) { $('r-pc5').innerHTML = Parser.E('Fill bill & tip!'); return; }
    const tip = Parser.R4(bill * pct / 100);
    const total = Parser.R4(bill + tip);
    const each = Parser.R4(total / split);
    $('r-pc5').innerHTML = Parser.B(`Tip: $${tip} | Total: $${total}${split > 1 ? ` | Each: $${each}` : ''}`, '💰 Tip Calculator:', [
        { m: `Tip = ${pct}% × $${bill} = $${tip}`, w: 'The tip amount.' },
        { m: `Total = $${bill} + $${tip} = $${total}`, w: 'Bill plus tip.' },
        ...(split > 1 ? [{ m: `Per person = $${total} ÷ ${split} = $${each}`, w: `Split evenly among ${split} people.` }] : [])
    ]);
    History.save('Percent', `Tip on $${bill}`, `$${tip}`);
}

function solvePow() {
    const b = V('pw1a'), e = V('pw1b');
    if (isNaN(b) || isNaN(e)) { $('r-pw1').innerHTML = Parser.E('Fill both!'); return; }
    const r = Parser.R(Math.pow(b, e));
    let st = [{ m: `${b}^${e}`, w: `Exponentiation: ${b} used as a factor ${e} time(s).` }];
    if (Number.isInteger(e) && e > 0 && e <= 10) st.push({ m: `= ${Array(e).fill(b).join(' × ')}`, w: 'Writing out the repeated multiplication.' });
    if (e === 0) st.push({ m: 'Any non-zero number raised to 0 equals 1', w: 'Because aⁿ/aⁿ = 1 = a⁰. Fundamental exponent rule.' });
    if (e < 0) st.push({ m: `Negative exponent: ${b}^${e} = 1/${b}^${Math.abs(e)} = ${r}`, w: 'A negative exponent means "take the reciprocal".' });
    st.push({ m: `= ${r}`, w: 'Final answer! 🎉' });
    $('r-pw1').innerHTML = Parser.B(r, `${b}^${e} =`, st);
    History.save('Powers', `${b}^${e}`, r.toString());
}

function solveRoot() {
    const n = V('pw2a'), x = V('pw2b');
    if (isNaN(n) || isNaN(x) || n === 0) { $('r-pw2').innerHTML = Parser.E('Fill both, n ≠ 0!'); return; }
    if (x < 0 && n % 2 === 0) { $('r-pw2').innerHTML = Parser.E("Can't take even root of negative in real numbers!"); return; }
    const r = Parser.R(Math.pow(Math.abs(x), 1 / n) * Math.sign(x));
    const nm = n === 2 ? 'Square' : n === 3 ? 'Cube' : `${n}th`;
    $('r-pw2').innerHTML = Parser.B(r, `${n}√${x} =`, [
        { m: `${nm} root of ${x}`, w: `Asks: "What number multiplied by itself ${n} times gives ${x}?"` },
        { m: `${n}√${x} = ${x}^(1/${n})`, w: 'Roots are fractional exponents! Key insight from algebra.' },
        { m: `= ${r}`, w: `Verify: ${r}^${n} ≈ ${Parser.R4(Math.pow(r, n))} ✓` }
    ]);
    History.save('Powers', `${n}√${x}`, r.toString());
}

function solveLog() {
    const b = V('pw3a'), x = V('pw3b');
    if (isNaN(b) || isNaN(x) || b <= 0 || b === 1 || x <= 0) { $('r-pw3').innerHTML = Parser.E('Base > 0, ≠ 1; number > 0!'); return; }
    const r = Parser.R(Math.log(x) / Math.log(b));
    $('r-pw3').innerHTML = Parser.B(r, `log_${b}(${x}) =`, [
        { m: `log_${b}(${x}) asks: "${b} to what power equals ${x}?"`, w: 'Logarithms are the INVERSE of exponents. If bⁿ = x, then log_b(x) = n.' },
        { m: `Using change of base: log_b(x) = ln(x) / ln(b)`, w: 'We can compute any base using natural log.' },
        { m: `= ln(${x}) / ln(${b}) = ${r}`, w: `Verify: ${b}^${r} ≈ ${Parser.R4(Math.pow(b, r))} ✓` }
    ]);
    History.save('Powers', `log_${b}(${x})`, r.toString());
}

function solveFact() {
    const n = parseInt(V('pw4a'));
    if (isNaN(n) || n < 0) { $('r-pw4').innerHTML = Parser.E('Non-negative integer required!'); return; }
    if (n > 170) { $('r-pw4').innerHTML = Parser.E('Maximum 170!'); return; }
    const r = Parser.fact(n);
    let st = [{ m: `${n}!`, w: `Factorial: multiply all positive integers from ${n} down to 1.` }];
    if (n === 0) st.push({ m: '0! = 1 (by definition)', w: "There's exactly ONE way to arrange zero items — do nothing!" });
    else if (n <= 12) st.push({ m: `= ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${r.toLocaleString()}`, w: 'Multiplied step by step.' });
    else st.push({ m: `= ${r.toLocaleString()}`, w: 'Factorials grow incredibly fast!' });
    $('r-pw4').innerHTML = Parser.B(r.toLocaleString(), `${n}! =`, st);
    History.save('Powers', `${n}!`, r.toLocaleString());
}

function solveGcdLcm() {
    const a = parseInt(V('pw5a')), b = parseInt(V('pw5b'));
    if (isNaN(a) || isNaN(b) || a <= 0 || b <= 0) { $('r-pw5').innerHTML = Parser.E('Two positive integers!'); return; }
    const g = Parser.gcd(a, b), l = Parser.lcm(a, b);
    $('r-pw5').innerHTML = Parser.B(`GCD = ${g}, LCM = ${l}`, 'GCD & LCM:', [
        { m: `GCD(${a}, ${b}) = ${g}`, w: 'Greatest Common Divisor — the LARGEST number dividing both evenly. Found via Euclidean algorithm.' },
        { m: `LCM(${a}, ${b}) = ${l}`, w: 'Least Common Multiple — the SMALLEST number both divide into.' },
        { m: `Identity: GCD × LCM = ${g} × ${l} = ${g * l} = ${a} × ${b} ✓`, w: 'Beautiful identity: GCD(a,b) × LCM(a,b) = a × b.' }
    ]);
    History.save('Powers', `GCD/LCM(${a},${b})`, `${g}/${l}`);
}

function solveTrig() {
    const fn = $('tfn').value, val = V('tv'), unit = $('tu').value;
    if (isNaN(val)) { $('r-trig').innerHTML = Parser.E('Enter a value!'); return; }
    const inv = ['asin', 'acos', 'atan'].includes(fn);
    const ext = ['sec', 'csc', 'cot'].includes(fn);
    let result, steps = [];

    if (!inv && !ext) {
        const rad = unit === 'deg' ? val * Math.PI / 180 : val;
        result = Parser.R(Math[fn](rad));
        const why = { sin: 'Opposite / Hypotenuse (SOH)', cos: 'Adjacent / Hypotenuse (CAH)', tan: 'Opposite / Adjacent (TOA)' };
        steps = [
            { m: `${fn}(${val}${unit === 'deg' ? '°' : ' rad'})`, w: 'Computing a trigonometric ratio.' },
            { m: unit === 'deg' ? `Convert: ${val}° × (π/180) = ${Parser.R4(rad)} radians` : 'Already in radians.', w: 'Trig functions internally work with radians. 360° = 2π radians.' },
            { m: why[fn] || '', w: 'SOH-CAH-TOA: the memory trick for right triangle ratios.' },
            { m: `= ${result}`, w: 'Result. sin/cos always between -1 and 1.' }
        ];
    } else if (ext) {
        const rad = unit === 'deg' ? val * Math.PI / 180 : val;
        if (fn === 'sec') result = Parser.R(1 / Math.cos(rad));
        else if (fn === 'csc') result = Parser.R(1 / Math.sin(rad));
        else result = Parser.R(Math.cos(rad) / Math.sin(rad));
        steps = [
            { m: `${fn}(${val}${unit === 'deg' ? '°' : ''})`, w: 'Reciprocal trig function.' },
            { m: 'sec = 1/cos, csc = 1/sin, cot = cos/sin', w: 'These are reciprocals of basic trig functions.' },
            { m: `= ${result}`, w: 'Result.' }
        ];
    } else {
        if ((fn === 'asin' || fn === 'acos') && (val < -1 || val > 1)) {
            $('r-trig').innerHTML = Parser.E('arcsin/arccos: input must be between -1 and 1!');
            return;
        }
        const rad = Math[fn](val);
        const deg = Parser.R4(rad * 180 / Math.PI);
        result = unit === 'deg' ? `${deg}°` : `${Parser.R4(rad)} rad`;
        steps = [
            { m: `${fn}(${val})`, w: `Inverse trig: finding the ANGLE whose ${fn.substring(1)} equals ${val}.` },
            { m: `= ${deg}° = ${Parser.R4(rad)} radians`, w: 'The angle in both units. Inverse trig "undoes" the trig function.' }
        ];
    }
    $('r-trig').innerHTML = Parser.B(result, 'Answer:', steps);
    History.save('Trig', `${fn}(${val})`, result.toString());
}

function checkPrime() {
    const n = parseInt(V('npn'));
    if (isNaN(n) || n < 2) { $('r-nm1').innerHTML = Parser.E('Enter integer ≥ 2!'); return; }
    let isPrime = true;
    const factors = [];
    for (let i = 2; i <= Math.sqrt(n); i++) {
        if (n % i === 0) {
            isPrime = false;
            factors.push(i);
            if (i !== n / i) factors.push(n / i);
        }
    }
    factors.sort((a, b) => a - b);
    $('r-nm1').innerHTML = Parser.B(isPrime ? `${n} is PRIME ✅` : `${n} is NOT prime ❌`, 'Prime Check:', [
        { m: `Testing ${n}`, w: `We only need to check divisors up to √${n} ≈ ${Parser.R4(Math.sqrt(n))}.` },
        isPrime
            ? { m: `No divisors found between 2 and ${Math.floor(Math.sqrt(n))}`, w: `${n} is only divisible by 1 and itself — definition of a prime!` }
            : { m: `Divisors found: ${factors.join(', ')}`, w: `${n} has factors other than 1 and itself, so it's composite.` }
    ]);
    History.save('Number', `Prime(${n})`, isPrime ? 'Yes' : 'No');
}

function factorize() {
    const n = parseInt(V('nfn'));
    if (isNaN(n) || n < 2) { $('r-nm2').innerHTML = Parser.E('Enter integer ≥ 2!'); return; }
    let num = n;
    const factors = [];
    for (let i = 2; i <= num; i++) {
        while (num % i === 0) { factors.push(i); num /= i; }
    }
    const grouped = {};
    factors.forEach(f => grouped[f] = (grouped[f] || 0) + 1);
    const expr = Object.entries(grouped).map(([f, c]) => c > 1 ? `${f}^${c}` : f).join(' × ');
    $('r-nm2').innerHTML = Parser.B(`${n} = ${expr}`, 'Prime Factorization:', [
        { m: `${n} = ${factors.join(' × ')}`, w: 'Break down by repeatedly dividing by the smallest prime factor.' },
        { m: `= ${expr}`, w: 'Expressed with exponents. Every integer > 1 has a UNIQUE prime factorization (Fundamental Theorem of Arithmetic).' }
    ]);
    History.save('Number', `Factor(${n})`, expr);
}

function baseConvert() {
    const val = $('nbv').value.trim();
    const from = parseInt(V('nbf')), to = parseInt(V('nbt'));
    if (!val || isNaN(from) || isNaN(to) || from < 2 || from > 36 || to < 2 || to > 36) {
        $('r-nm3').innerHTML = Parser.E('Valid value and bases (2-36)!');
        return;
    }
    try {
        const dec = parseInt(val, from);
        if (isNaN(dec)) { $('r-nm3').innerHTML = Parser.E('Invalid number for that base!'); return; }
        const result = dec.toString(to).toUpperCase();
        $('r-nm3').innerHTML = Parser.B(`${val} (base ${from}) = ${result} (base ${to})`, 'Base Conversion:', [
            { m: `Step 1: ${val} (base ${from}) → ${dec} (base 10)`, w: 'First convert to decimal by multiplying each digit by its place value.' },
            { m: `Step 2: ${dec} (base 10) → ${result} (base ${to})`, w: 'Then repeatedly divide by target base, collecting remainders.' },
            { m: `Common bases: Binary(2), Octal(8), Decimal(10), Hex(16)`, w: 'Computers use binary. Hex is popular in programming because each hex digit = 4 binary digits.' }
        ]);
        History.save('Number', `${val}_${from}→base${to}`, result);
    } catch {
        $('r-nm3').innerHTML = Parser.E('Invalid number for that base!');
    }
}

function genFib() {
    const n = parseInt(V('fibn'));
    if (isNaN(n) || n < 1 || n > 100) { $('r-nm4').innerHTML = Parser.E('Enter 1-100!'); return; }
    const fib = [0, 1];
    for (let i = 2; i < n; i++) fib.push(fib[i - 1] + fib[i - 2]);
    const seq = fib.slice(0, n);
    $('r-nm4').innerHTML = Parser.B(seq.join(', '), `First ${n} Fibonacci Numbers:`, [
        { m: `F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)`, w: 'Each Fibonacci number is the sum of the two before it. Found everywhere in nature — sunflowers, shells, galaxies!' },
        { m: `Sequence: ${seq.slice(0, Math.min(15, n)).join(', ')}${n > 15 ? '...' : ''}`, w: 'The ratio F(n)/F(n-1) approaches the Golden Ratio φ ≈ 1.618.' },
        { m: `F(${n - 1}) = ${seq[n - 1].toLocaleString()}`, w: `The ${n}th Fibonacci number. These grow exponentially.` }
    ]);
    History.save('Number', `Fib(${n})`, seq[n - 1].toLocaleString());
}