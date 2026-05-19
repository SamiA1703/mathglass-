const Algebra = {

    linear() {
        const a = V('la'), b = V('lb'), c = V('lc');
        if ([a, b, c].some(isNaN)) {
            $('r-lin').innerHTML = Parser.E('Please fill all fields!');
            return;
        }
        if (a === 0) {
            $('r-lin').innerHTML = Parser.E("'a' cannot be 0 — that would remove x from the equation!");
            return;
        }
        const x = Parser.R((c - b) / a);
        $('r-lin').innerHTML = Parser.B(`x = ${x}`, 'Solution:', [
            { m: `${a}x + ${b} = ${c}`, w: 'This is our starting equation. The goal is to get x alone on one side.' },
            { m: `${a}x = ${c} − ${b} = ${Parser.R(c - b)}`, w: `Subtract ${b} from both sides. Whatever we do to one side, we MUST do to the other to keep the equation balanced.` },
            { m: `x = ${Parser.R(c - b)} ÷ ${a} = ${x}`, w: `Divide both sides by ${a} to isolate x. We're "undoing" the multiplication.` },
            { m: `✅ Verify: ${a}(${x}) + ${b} = ${Parser.R(a * x + b)}`, w: 'Always plug your answer back in to check! If both sides equal, the solution is correct.' }
        ]);
        History.save('Algebra', `${a}x+${b}=${c}`, `x=${x}`);
    },

    quadratic() {
        const a = V('qa'), b = V('qb'), c = V('qc');
        if ([a, b, c].some(isNaN)) {
            $('r-quad').innerHTML = Parser.E('Please fill all fields!');
            return;
        }
        if (a === 0) {
            $('r-quad').innerHTML = Parser.E("'a' cannot be 0 — that would make it linear, not quadratic!");
            return;
        }

        const d = b * b - 4 * a * c;
        let steps = [
            { m: `${a}x² + ${b}x + ${c} = 0`, w: 'Quadratic equation — x² is the highest power.' },
            { m: `Quadratic Formula: x = (−b ± √(b²−4ac)) / 2a`, w: 'This formula works for ANY quadratic equation. It was derived by completing the square.' },
            { m: `Discriminant Δ = b² − 4ac = ${b}² − 4(${a})(${c}) = ${b * b} − ${4 * a * c} = ${Parser.R(d)}`, w: 'The discriminant tells us HOW MANY solutions exist: Δ>0 → two real roots, Δ=0 → one repeated root, Δ<0 → two complex roots.' }
        ];

        if (d > 0) {
            const sq = Math.sqrt(d);
            const x1 = Parser.R((-b + sq) / (2 * a));
            const x2 = Parser.R((-b - sq) / (2 * a));
            steps.push({ m: `√Δ = √${Parser.R(d)} = ${Parser.R(sq)}`, w: 'Since discriminant is positive, we get a real square root.' });
            steps.push({ m: `x₁ = (−${b} + ${Parser.R(sq)}) / ${2 * a} = ${x1}`, w: 'Using the + branch of ±.' });
            steps.push({ m: `x₂ = (−${b} − ${Parser.R(sq)}) / ${2 * a} = ${x2}`, w: 'Using the − branch of ±.' });
            steps.push({ m: `✅ Two distinct real roots!`, w: 'The parabola crosses the x-axis at two points.' });
            $('r-quad').innerHTML = Parser.B(`x₁ = ${x1}, x₂ = ${x2}`, 'Two Solutions:', steps);
            History.save('Algebra', `${a}x²+${b}x+${c}=0`, `x₁=${x1}, x₂=${x2}`);
        } else if (d === 0) {
            const x = Parser.R(-b / (2 * a));
            steps.push({ m: `Δ = 0 → One repeated root (double root)`, w: 'The parabola just touches the x-axis at exactly one point — its vertex.' });
            steps.push({ m: `x = −b/2a = −${b}/${2 * a} = ${x}`, w: 'When Δ=0, the ± part disappears, giving one answer.' });
            $('r-quad').innerHTML = Parser.B(`x = ${x}`, 'One Solution:', steps);
            History.save('Algebra', `${a}x²+${b}x+${c}=0`, `x=${x}`);
        } else {
            const re = Parser.R(-b / (2 * a));
            const im = Parser.R(Math.sqrt(-d) / (2 * a));
            steps.push({ m: `Δ < 0 → No real roots, only complex`, w: "Can't take √ of a negative number in real numbers. We use i = √(−1)." });
            steps.push({ m: `x = ${re} ± ${im}i`, w: 'Complex conjugate pair. The parabola never touches the x-axis.' });
            $('r-quad').innerHTML = Parser.B(`x = ${re} ± ${im}i`, 'Complex Solutions:', steps);
            History.save('Algebra', `${a}x²+${b}x+${c}=0`, `${re}±${im}i`);
        }
    },

    cubic() {
        const a = V('cba'), b = V('cbb'), c = V('cbc'), d = V('cbd');
        if ([a, b, c, d].some(isNaN) || a === 0) {
            $('r-cub').innerHTML = Parser.E('Fill all fields, a ≠ 0!');
            return;
        }
        const roots = [];
        for (let x = -100; x <= 100; x += 0.01) {
            const f1 = a * x ** 3 + b * x ** 2 + c * x + d;
            const f2 = a * (x + 0.01) ** 3 + b * (x + 0.01) ** 2 + c * (x + 0.01) + d;
            if (f1 * f2 <= 0) {
                let root = x - f1 * 0.01 / (f2 - f1);
                root = Parser.R4(root);
                if (!roots.some(r => Math.abs(r - root) < 0.01)) roots.push(root);
            }
        }
        $('r-cub').innerHTML = Parser.B(
            roots.length ? roots.map(r => `x=${r}`).join(', ') : 'No real roots in [-100, 100]',
            'Cubic Roots:',
            [
                { m: `${a}x³ + ${b}x² + ${c}x + ${d} = 0`, w: 'Cubic equation — solved numerically by scanning for sign changes.' },
                { m: `Found ${roots.length} real root(s)`, w: 'A cubic always has at least one real root (possibly outside our scan range), and can have up to three.' },
                { m: `Roots: ${roots.join(', ') || 'none in range'}`, w: 'Each root is where the cubic crosses the x-axis.' }
            ]
        );
        History.save('Algebra', `Cubic`, roots.join(',') || 'none');
    },

    system() {
        const a1 = V('s1a'), b1 = V('s1b'), c1 = V('s1c');
        const a2 = V('s2a'), b2 = V('s2b'), c2 = V('s2c');
        if ([a1, b1, c1, a2, b2, c2].some(isNaN)) {
            $('r-sys').innerHTML = Parser.E('Fill all fields!');
            return;
        }
        const det = a1 * b2 - a2 * b1;
        if (Math.abs(det) < 1e-10) {
            $('r-sys').innerHTML = Parser.B('No unique solution', 'System:', [
                { m: `Determinant D = ${a1}×${b2} − ${a2}×${b1} = ${Parser.R(det)}`, w: 'D=0 means the lines are either parallel (no solution) or identical (infinite solutions).' }
            ]);
            return;
        }
        const x = Parser.R((c1 * b2 - c2 * b1) / det);
        const y = Parser.R((a1 * c2 - a2 * c1) / det);
        $('r-sys').innerHTML = Parser.B(`x = ${x}, y = ${y}`, 'Solution:', [
            { m: `Equation 1: ${a1}x + ${b1}y = ${c1}`, w: 'Our first equation.' },
            { m: `Equation 2: ${a2}x + ${b2}y = ${c2}`, w: 'Our second equation.' },
            { m: `D = ${a1}×${b2} − ${a2}×${b1} = ${Parser.R(det)}`, w: "Cramer's Rule: compute the main determinant. If non-zero, a unique solution exists." },
            { m: `Dx = ${c1}×${b2} − ${c2}×${b1} = ${Parser.R(c1 * b2 - c2 * b1)}`, w: 'Replace x-column with constants to find Dx.' },
            { m: `x = Dx / D = ${x}`, w: 'Divide to get x.' },
            { m: `Dy = ${a1}×${c2} − ${a2}×${c1} = ${Parser.R(a1 * c2 - a2 * c1)}`, w: 'Replace y-column with constants to find Dy.' },
            { m: `y = Dy / D = ${y}`, w: 'Divide to get y.' },
            { m: `✅ Verify: ${a1}(${x}) + ${b1}(${y}) = ${Parser.R(a1 * x + b1 * y)}`, w: 'Plug back into equation 1 to confirm!' }
        ]);
        History.save('Algebra', 'System', `x=${x}, y=${y}`);
    },

    inequality() {
        const a = V('ia'), b = V('ibb'), c = V('ic');
        const op = $('iop').value;
        if ([a, b, c].some(isNaN) || a === 0) {
            $('r-ineq').innerHTML = Parser.E('Fill all fields, a ≠ 0!');
            return;
        }
        const val = Parser.R((c - b) / a);
        const flip = a < 0;
        const opMap = {
            '>': flip ? '<' : '>',
            '>=': flip ? '<=' : '>=',
            '<': flip ? '>' : '<',
            '<=': flip ? '>=' : '<='
        };
        const result = `x ${opMap[op]} ${val}`;
        $('r-ineq').innerHTML = Parser.B(result, 'Solution:', [
            { m: `${a}x + ${b} ${op} ${c}`, w: 'Starting inequality.' },
            { m: `${a}x ${op} ${Parser.R(c - b)}`, w: `Subtract ${b} from both sides.` },
            { m: `x ${opMap[op]} ${val}`, w: flip ? '⚠️ Dividing by a NEGATIVE number FLIPS the inequality sign! Most common mistake in inequalities.' : 'Divide both sides by a. Sign stays the same since a is positive.' }
        ]);
        History.save('Algebra', 'Inequality', result);
    }
};