const Calculus = {

    derivative() {
        const a = V('dca'), n = V('dcn');
        if (isNaN(a) || isNaN(n)) {
            $('r-cl1').innerHTML = Parser.E('Fill both fields!');
            return;
        }
        const nc = Parser.R(a * n);
        const np = Parser.R(n - 1);
        let result;
        if (n === 0) result = '0';
        else if (np === 0) result = `${nc}`;
        else if (np === 1) result = nc === 1 ? 'x' : `${nc}x`;
        else result = nc === 1 ? `x^${np}` : `${nc}x^${np}`;

        $('r-cl1').innerHTML = Parser.B(result, `d/dx [${a}x^${n}] =`, [
            { m: `Power Rule: d/dx [ax^n] = a·n·x^(n-1)`, w: 'The Power Rule is THE most fundamental derivative rule. Bring the exponent down as a coefficient, then reduce the exponent by 1.' },
            { m: `New coefficient: ${a} × ${n} = ${nc}`, w: 'Multiply the original coefficient by the original exponent.' },
            { m: `New exponent: ${n} − 1 = ${np}`, w: 'The exponent decreases by exactly 1.' },
            { m: `Result: ${result}`, w: n === 0 ? "The derivative of a constant is ALWAYS 0 — constants don't change, so their rate of change is zero!" : 'This derivative gives the slope of the tangent line at any point x. 📈' }
        ]);
        History.save('Calculus', `d/dx[${a}x^${n}]`, result);
    },

    integral() {
        const a = V('ica'), n = V('icn');
        if (isNaN(a) || isNaN(n)) {
            $('r-cl2').innerHTML = Parser.E('Fill both fields!');
            return;
        }

        if (n === -1) {
            const result = a === 1 ? 'ln|x| + C' : `${a}·ln|x| + C`;
            $('r-cl2').innerHTML = Parser.B(result, `∫ ${a}/x dx =`, [
                { m: `Special case: n = −1`, w: "The power rule DOESN'T work when n = −1 because it would divide by zero." },
                { m: `∫ 1/x dx = ln|x| + C`, w: 'The integral of 1/x is the natural logarithm. This is a famous exception!' },
                { m: `Result: ${result}`, w: 'The |x| handles negative values. +C is the constant of integration.' }
            ]);
            History.save('Calculus', `∫${a}/x dx`, result);
            return;
        }

        const np = Parser.R(n + 1);
        const nc = Parser.R(a / np);
        const result = `${nc}x^${np} + C`;

        $('r-cl2').innerHTML = Parser.B(result, `∫ ${a}x^${n} dx =`, [
            { m: `Reverse Power Rule: ∫ ax^n dx = a·x^(n+1)/(n+1) + C`, w: 'Integration is the REVERSE of differentiation. Increase exponent by 1, then divide by the new exponent.' },
            { m: `New exponent: ${n} + 1 = ${np}`, w: 'Exponent goes UP by 1 (opposite of derivative where it goes down).' },
            { m: `New coefficient: ${a} ÷ ${np} = ${nc}`, w: 'Divide the coefficient by the new exponent.' },
            { m: `Result: ${result}`, w: 'The +C is CRUCIAL — it represents the "constant of integration" because infinitely many functions have the same derivative. 🌟' }
        ]);
        History.save('Calculus', `∫${a}x^${n}`, result);
    },

    definite() {
        const a = V('dfia'), b = V('dfib');
        const expr = $('dfix').value.trim();
        if (isNaN(a) || isNaN(b) || !expr) {
            $('r-cl3').innerHTML = Parser.E('Fill all fields!');
            return;
        }
        let n = 1000;
        if (n % 2 !== 0) n++;
        const h = (b - a) / n;
        let sum = Parser.safeEval(expr, a) + Parser.safeEval(expr, b);
        for (let i = 1; i < n; i++) {
            const x = a + i * h;
            sum += (i % 2 === 0 ? 2 : 4) * Parser.safeEval(expr, x);
        }
        const result = Parser.R(h / 3 * sum);

        $('r-cl3').innerHTML = Parser.B(result, `∫[${a} to ${b}] (${expr}) dx ≈`, [
            { m: `Using Simpson's Rule with n = ${n} subintervals`, w: "Simpson's Rule approximates the integral by fitting parabolas through consecutive points — much more accurate than rectangles!" },
            { m: `Step size h = (${b} − ${a}) / ${n} = ${Parser.R4(h)}`, w: 'Smaller h means more precision but slower computation.' },
            { m: `Formula: (h/3) × [f(a) + 4·f(x₁) + 2·f(x₂) + ... + f(b)]`, w: "Simpson's Rule weights middle points by 4 and 2 alternately." },
            { m: `Result ≈ ${result}`, w: 'The definite integral represents the SIGNED AREA under the curve between the bounds.' }
        ]);
        History.save('Calculus', `∫[${a},${b}] ${expr}`, result.toString());
    },

    limit() {
        const c = V('lmc');
        const expr = $('lmx').value.trim();
        if (isNaN(c) || !expr) {
            $('r-cl4').innerHTML = Parser.E('Fill all fields!');
            return;
        }
        const eps = [0.1, 0.01, 0.001, 0.0001, 0.00001];
        const left = eps.map(e => ({ e, v: Parser.R(Parser.safeEval(expr, c - e)) }));
        const right = eps.map(e => ({ e, v: Parser.R(Parser.safeEval(expr, c + e)) }));
        const lL = left[left.length - 1].v;
        const lR = right[right.length - 1].v;
        const converges = isFinite(lL) && isFinite(lR) && Math.abs(lL - lR) < 0.001;
        const limit = converges ? Parser.R4((lL + lR) / 2) : 'DNE';

        $('r-cl4').innerHTML = Parser.B(limit, `lim x→${c} of ${expr} =`, [
            { m: `Approaching x = ${c} from both sides`, w: "We test values getting closer and closer to see if the function converges to a single value." },
            { m: `From left:  ${left.map(l => `f(${Parser.R4(c - l.e)})=${l.v}`).join(', ')}`, w: 'Values as x approaches from below.' },
            { m: `From right: ${right.map(r => `f(${Parser.R4(c + r.e)})=${r.v}`).join(', ')}`, w: 'Values as x approaches from above.' },
            {
                m: converges ? `Both sides converge to ${limit} ✓` : 'Left and right limits differ → Limit Does Not Exist',
                w: converges ? 'The limit exists because both one-sided limits equal the same value!' : 'For a limit to exist, both one-sided limits must be equal.'
            }
        ]);
        History.save('Calculus', `lim(${expr}, x→${c})`, limit.toString());
    }
};