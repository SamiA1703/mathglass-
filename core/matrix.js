const Matrix = {

    sizeMap: {
        A: ['mr1', 'mc1'],
        A2: ['m2ar', 'm2ac'],
        B: ['m2br', 'm2bc']
    },

    init() {
        Matrix.build('A');
        Matrix.build('A2');
        Matrix.build('B');
    },

    getSize(prefix) {
        const [rId, cId] = Matrix.sizeMap[prefix] || ['mr1', 'mc1'];
        return {
            rows: parseInt($(rId)?.value || 2),
            cols: parseInt($(cId)?.value || 2)
        };
    },

    build(prefix) {
        const { rows, cols } = Matrix.getSize(prefix);
        const c = $('mt-' + prefix);
        if (!c) return;
        c.style.gridTemplateColumns = `repeat(${cols}, 52px)`;
        c.innerHTML = '';
        for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
                const i = document.createElement('input');
                i.type = 'number';
                i.className = 'mc';
                i.id = `m-${prefix}-${r}-${col}`;
                i.value = '0';
                c.appendChild(i);
            }
        }
    },

    get(prefix) {
        const { rows, cols } = Matrix.getSize(prefix);
        const m = [];
        for (let r = 0; r < rows; r++) {
            m[r] = [];
            for (let col = 0; col < cols; col++) {
                const v = parseFloat($(`m-${prefix}-${r}-${col}`)?.value || 0);
                m[r][col] = isNaN(v) ? 0 : v;
            }
        }
        return m;
    },

    random(prefix) {
        const { rows, cols } = Matrix.getSize(prefix);
        for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
                const el = $(`m-${prefix}-${r}-${col}`);
                if (el) el.value = Math.floor(Math.random() * 19) - 9;
            }
        }
    },

    identity(prefix) {
        const { rows, cols } = Matrix.getSize(prefix);
        for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
                const el = $(`m-${prefix}-${r}-${col}`);
                if (el) el.value = r === col ? 1 : 0;
            }
        }
    },

    toHTML(m, color = '#a78bfa') {
        const cols = m[0].length;
        let h = `<div class="md" style="grid-template-columns:repeat(${cols},auto);border-color:${color}">`;
        m.forEach(row => row.forEach(v => {
            h += `<div class="mdc" style="color:${color}">${Parser.R4(v)}</div>`;
        }));
        return h + '</div>';
    },

    detCalc(m) {
        const n = m.length;
        if (n === 1) return m[0][0];
        if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
        let d = 0;
        for (let j = 0; j < n; j++) {
            const minor = m.filter((_, i) => i !== 0).map(r => r.filter((_, c) => c !== j));
            d += (-1) ** j * m[0][j] * Matrix.detCalc(minor);
        }
        return d;
    },

    det() {
        const m = Matrix.get('A');
        const { rows, cols } = Matrix.getSize('A');
        if (rows !== cols) {
            $('r-mx1').innerHTML = Parser.E('Determinant requires a SQUARE matrix!');
            return;
        }
        const d = Parser.R4(Matrix.detCalc(m));
        $('r-mx1').innerHTML = Parser.B(`Det = ${d}`, 'Determinant:', [
            { m: `Computing determinant of ${rows}×${cols} matrix`, w: 'The determinant is a single number that encodes important properties of a matrix.' },
            { m: rows === 2 ? `For 2×2: det = ad − bc = ${m[0][0]}×${m[1][1]} − ${m[0][1]}×${m[1][0]} = ${d}` : `Computed using cofactor expansion along first row.`, w: rows === 2 ? 'Cross-multiply and subtract — the classic 2×2 formula.' : 'For larger matrices, we expand along a row using minors and cofactors recursively.' },
            { m: `Result: ${d}`, w: d === 0 ? 'Det = 0 → Matrix is SINGULAR (no inverse exists). It "squishes" space to a lower dimension.' : 'Det ≠ 0 → Matrix is INVERTIBLE. It preserves dimensionality. ✓' }
        ]);
        History.save('Matrix', 'Det(A)', d.toString());
    },

    transpose() {
        const m = Matrix.get('A');
        const { rows, cols } = Matrix.getSize('A');
        const T = [];
        for (let c = 0; c < cols; c++) {
            T[c] = [];
            for (let r = 0; r < rows; r++) T[c][r] = m[r][c];
        }
        let h = Parser.B('Transpose computed', 'Aᵀ:', [
            { m: `Original: ${rows}×${cols} → Transposed: ${cols}×${rows}`, w: 'Rows become columns, columns become rows. Element [i][j] → [j][i].' },
            { m: 'Like reflecting the matrix across its main diagonal.', w: 'A useful operation in linear algebra and physics.' }
        ]);
        h = h.replace('</div></div>', '') + '<div style="margin-top:8px">' + Matrix.toHTML(T, '#06b6d4') + '</div></div></div>';
        $('r-mx1').innerHTML = h;
        History.save('Matrix', 'Transpose(A)', `${cols}×${rows}`);
    },

    inverse() {
        const m = Matrix.get('A');
        const { rows, cols } = Matrix.getSize('A');
        if (rows !== cols) {
            $('r-mx1').innerHTML = Parser.E('Inverse requires a SQUARE matrix!');
            return;
        }
        const d = Matrix.detCalc(m);
        if (Math.abs(d) < 1e-10) {
            $('r-mx1').innerHTML = Parser.E('Det = 0 → Matrix is SINGULAR. No inverse exists!');
            return;
        }
        const cofM = m.map((row, i) => row.map((_, j) => {
            const minor = m.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
            return (-1) ** (i + j) * Matrix.detCalc(minor);
        }));
        const adj = cofM[0].map((_, i) => cofM.map(row => row[i]));
        const inv = adj.map(row => row.map(v => Parser.R4(v / d)));
        let h = Parser.B(`Det = ${Parser.R4(d)} ≠ 0 ✓`, 'Inverse A⁻¹:', [
            { m: 'A⁻¹ = (1/det) × adj(A)', w: 'The inverse is computed using the adjugate (transpose of cofactor matrix) divided by the determinant.' },
            { m: `Cofactor matrix → Transpose → Multiply by 1/${Parser.R4(d)}`, w: 'Each entry uses the (-1)^(i+j) sign pattern with minor determinants.' },
            { m: 'A × A⁻¹ = I (Identity matrix)', w: 'The defining property: multiplying a matrix by its inverse gives the identity matrix.' }
        ]);
        h = h.replace('</div></div>', '') + '<div style="margin-top:8px">' + Matrix.toHTML(inv, '#ec4899') + '</div></div></div>';
        $('r-mx1').innerHTML = h;
        History.save('Matrix', 'Inverse(A)', 'computed');
    },

    trace() {
        const m = Matrix.get('A');
        const { rows, cols } = Matrix.getSize('A');
        if (rows !== cols) {
            $('r-mx1').innerHTML = Parser.E('Trace requires a SQUARE matrix!');
            return;
        }
        const tr = m.reduce((s, row, i) => s + row[i], 0);
        const diag = m.map((row, i) => row[i]);
        $('r-mx1').innerHTML = Parser.B(`Trace = ${Parser.R4(tr)}`, 'Trace:', [
            { m: `Trace = sum of main diagonal`, w: 'The main diagonal runs from top-left to bottom-right.' },
            { m: `= ${diag.join(' + ')} = ${Parser.R4(tr)}`, w: 'Sum all diagonal elements. The trace equals the sum of all eigenvalues!' }
        ]);
        History.save('Matrix', 'Trace(A)', Parser.R4(tr).toString());
    },

    rref() {
        const m = Matrix.get('A');
        const { rows, cols } = Matrix.getSize('A');
        const mat = m.map(r => [...r]);
        const steps = [];
        let pRow = 0;
        for (let col = 0; col < cols && pRow < rows; col++) {
            let maxR = pRow;
            for (let r = pRow + 1; r < rows; r++) {
                if (Math.abs(mat[r][col]) > Math.abs(mat[maxR][col])) maxR = r;
            }
            if (Math.abs(mat[maxR][col]) < 1e-10) continue;
            if (maxR !== pRow) {
                [mat[pRow], mat[maxR]] = [mat[maxR], mat[pRow]];
                steps.push({ m: `R${pRow + 1} ↔ R${maxR + 1}`, w: 'Swap rows to get the largest pivot element on top for numerical stability.' });
            }
            const sc = mat[pRow][col];
            mat[pRow] = mat[pRow].map(v => Parser.R4(v / sc));
            steps.push({ m: `R${pRow + 1} ÷ ${Parser.R4(sc)}`, w: 'Scale the pivot row so the leading entry becomes 1.' });
            for (let r = 0; r < rows; r++) {
                if (r === pRow || Math.abs(mat[r][col]) < 1e-10) continue;
                const f = mat[r][col];
                mat[r] = mat[r].map((v, c) => Parser.R4(v - f * mat[pRow][c]));
                steps.push({ m: `R${r + 1} − (${Parser.R4(f)}) × R${pRow + 1}`, w: 'Eliminate this column entry to create zeros above and below the pivot.' });
            }
            pRow++;
        }
        let h = Parser.B('RREF Complete', 'Reduced Row Echelon Form:', steps);
        h = h.replace('</div></div>', '') + '<div style="margin-top:8px">' + Matrix.toHTML(mat, '#22c55e') + '</div></div></div>';
        $('r-mx1').innerHTML = h;
        History.save('Matrix', 'RREF(A)', 'computed');
    },

    operate(op) {
        const A = Matrix.get('A2');
        const B = Matrix.get('B');
        const { rows: rA, cols: cA } = Matrix.getSize('A2');
        const { rows: rB, cols: cB } = Matrix.getSize('B');

        if (op === '+' || op === '-') {
            if (rA !== rB || cA !== cB) {
                $('r-mx2').innerHTML = Parser.E(`Matrices must be SAME size to ${op === '+' ? 'add' : 'subtract'}!`);
                return;
            }
            const Res = A.map((row, i) => row.map((v, j) => op === '+' ? Parser.R4(v + B[i][j]) : Parser.R4(v - B[i][j])));
            let h = Parser.B(`A ${op} B computed`, `Matrix ${op === '+' ? 'Addition' : 'Subtraction'}:`, [
                { m: `Both matrices are ${rA}×${cA} ✓`, w: `${op === '+' ? 'Addition' : 'Subtraction'} requires matrices to be the same dimensions.` },
                { m: `(A ${op} B)[i][j] = A[i][j] ${op} B[i][j]`, w: `${op === '+' ? 'Add' : 'Subtract'} corresponding elements element-by-element.` }
            ]);
            h = h.replace('</div></div>', '') + '<div style="margin-top:8px">' + Matrix.toHTML(Res, op === '+' ? '#ec4899' : '#6366f1') + '</div></div></div>';
            $('r-mx2').innerHTML = h;
        } else {
            if (cA !== rB) {
                $('r-mx2').innerHTML = Parser.E(`Cannot multiply: A has ${cA} columns but B has ${rB} rows. They must match!`);
                return;
            }
            const Res = [];
            for (let i = 0; i < rA; i++) {
                Res[i] = [];
                for (let j = 0; j < cB; j++) {
                    let s = 0;
                    for (let k = 0; k < cA; k++) s += A[i][k] * B[k][j];
                    Res[i][j] = Parser.R4(s);
                }
            }
            let h = Parser.B(`${rA}×${cA} × ${rB}×${cB} = ${rA}×${cB}`, 'Matrix Multiplication:', [
                { m: `A is ${rA}×${cA}, B is ${rB}×${cB}`, w: 'For multiplication, columns of A must equal rows of B.' },
                { m: '(A × B)[i][j] = Σ A[i][k] × B[k][j]', w: 'Each element is the dot product of a row from A with a column from B.' },
                { m: `Result is ${rA}×${cB}`, w: 'Important: A × B ≠ B × A in general! Matrix multiplication is NOT commutative.' }
            ]);
            h = h.replace('</div></div>', '') + '<div style="margin-top:8px">' + Matrix.toHTML(Res, '#f59e0b') + '</div></div></div>';
            $('r-mx2').innerHTML = h;
        }
        History.save('Matrix', `A${op}B`, 'computed');
    }
};