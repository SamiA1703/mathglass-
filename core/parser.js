const Parser = {
    R(n, d = 6) {
        if (!isFinite(n) || isNaN(n)) return n;
        if (Number.isInteger(n)) return n;
        return Math.round(n * 10 ** d) / 10 ** d;
    },

    R4(n) {
        return Parser.R(n, 4);
    },

    E(msg) {
        return `<div class="er">⚠️ ${msg}</div>`;
    },

    B(answer, label, steps) {
        let h = `<div class="rc"><div class="ab"><div class="al">${label}</div><div class="av">${answer}</div></div>`;
        if (steps && steps.length) {
            h += `<div class="shx">📝 Step-by-Step Explanation:</div>`;
            steps.forEach((s, i) => {
                h += `<div class="step"><div class="sn2">${i + 1}</div><div class="sb2"><div class="sm">${s.m}</div><div class="sw">${s.w}</div></div></div>`;
            });
        }
        return h + '</div>';
    },

    fact(n) {
        if (n < 0) return NaN;
        if (n <= 1) return 1;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    },

    gcd(a, b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b) { [a, b] = [b, a % b]; }
        return a;
    },

    lcm(a, b) {
        return Math.abs(a * b) / Parser.gcd(a, b);
    },

    comb(n, r) {
        if (r > n || r < 0) return 0;
        if (r === 0 || r === n) return 1;
        let s = 0;
        for (let i = 0; i < r; i++) s += Math.log(n - i) - Math.log(i + 1);
        return Math.round(Math.exp(s));
    },

    perm(n, r) {
        if (r > n || r < 0) return 0;
        let s = 1;
        for (let i = 0; i < r; i++) s *= (n - i);
        return s;
    },

    parseNums(s) {
        return s.split(/[\s,;]+/).map(x => parseFloat(x.trim())).filter(n => !isNaN(n));
    },

    normalCDF(z) {
        const a1 = .254829592, a2 = -.284496736, a3 = 1.421413741;
        const a4 = -1.453152027, a5 = 1.061405429, p = .3275911;
        const s = z < 0 ? -1 : 1;
        const az = Math.abs(z) / Math.sqrt(2);
        const t = 1 / (1 + p * az);
        const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-az * az);
        return .5 * (1 + s * y);
    },

    safeEval(expr, x) {
        try {
            return Function(
                '"use strict";const x=' + x +
                ';const sin=Math.sin,cos=Math.cos,tan=Math.tan,' +
                'asin=Math.asin,acos=Math.acos,atan=Math.atan,' +
                'sqrt=Math.sqrt,abs=Math.abs,log=Math.log,ln=Math.log,' +
                'log10=Math.log10,log2=Math.log2,exp=Math.exp,' +
                'ceil=Math.ceil,floor=Math.floor,round=Math.round,' +
                'PI=Math.PI,E=Math.E,e=Math.E,pow=Math.pow,sign=Math.sign,cbrt=Math.cbrt,' +
                'max=Math.max,min=Math.min,random=Math.random,' +
                'sec=a=>1/Math.cos(a),csc=a=>1/Math.sin(a),cot=a=>Math.cos(a)/Math.sin(a);' +
                'return(' + expr + ')'
            )();
        } catch {
            return NaN;
        }
    },

    evalFull(expr) {
        return Function(
            '"use strict";const sin=Math.sin,cos=Math.cos,tan=Math.tan,' +
            'asin=Math.asin,acos=Math.acos,atan=Math.atan,sqrt=Math.sqrt,' +
            'abs=Math.abs,log=Math.log,ln=Math.log,log10=Math.log10,log2=Math.log2,' +
            'exp=Math.exp,PI=Math.PI,E=Math.E,pow=Math.pow,cbrt=Math.cbrt,' +
            'ceil=Math.ceil,floor=Math.floor,round=Math.round,' +
            'max=Math.max,min=Math.min,random=Math.random,' +
            'sec=a=>1/cos(a),csc=a=>1/sin(a),cot=a=>cos(a)/sin(a);' +
            'return(' + expr + ')'
        )();
    }
};

const V = id => parseFloat(document.getElementById(id)?.value);
const $ = id => document.getElementById(id);