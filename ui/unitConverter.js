const Converter = {

    UNITS: {
        length: {
            base: 'meter',
            units: {
                millimeter: 0.001, centimeter: 0.01, meter: 1, kilometer: 1000,
                inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.344, 'nautical mile': 1852
            }
        },
        weight: {
            base: 'kilogram',
            units: {
                milligram: 1e-6, gram: 0.001, kilogram: 1, 'metric ton': 1000,
                ounce: 0.0283495, pound: 0.453592, stone: 6.35029
            }
        },
        temperature: {
            special: true,
            units: { celsius: 1, fahrenheit: 1, kelvin: 1 },
            convert(v, f, t) {
                let c;
                if (f === 'celsius') c = v;
                else if (f === 'fahrenheit') c = (v - 32) * 5 / 9;
                else c = v - 273.15;
                if (t === 'celsius') return c;
                if (t === 'fahrenheit') return c * 9 / 5 + 32;
                return c + 273.15;
            },
            formula(f, t) {
                return {
                    'celsius-fahrenheit': '°F = °C × 9/5 + 32',
                    'fahrenheit-celsius': '°C = (°F − 32) × 5/9',
                    'celsius-kelvin': 'K = °C + 273.15',
                    'kelvin-celsius': '°C = K − 273.15',
                    'fahrenheit-kelvin': 'K = (°F − 32) × 5/9 + 273.15',
                    'kelvin-fahrenheit': '°F = (K − 273.15) × 9/5 + 32'
                }[`${f}-${t}`] || `${f} → ${t}`;
            }
        },
        area: {
            base: 'sq meter',
            units: {
                'sq mm': 1e-6, 'sq cm': 1e-4, 'sq meter': 1, 'sq km': 1e6,
                'sq inch': 6.4516e-4, 'sq foot': 0.092903, acre: 4046.86, hectare: 10000
            }
        },
        volume: {
            base: 'liter',
            units: {
                milliliter: 0.001, liter: 1, 'cubic meter': 1000,
                gallon: 3.78541, quart: 0.946353, pint: 0.473176,
                cup: 0.236588, 'fl oz': 0.0295735
            }
        },
        speed: {
            base: 'm/s',
            units: {
                'm/s': 1, 'km/h': 0.277778, mph: 0.44704,
                knot: 0.514444, 'ft/s': 0.3048, mach: 343
            }
        },
        time: {
            base: 'second',
            units: {
                millisecond: 0.001, second: 1, minute: 60, hour: 3600,
                day: 86400, week: 604800, month: 2629800, year: 31557600
            }
        },
        data: {
            base: 'byte',
            units: {
                bit: 0.125, byte: 1, kilobyte: 1024,
                megabyte: 1048576, gigabyte: 1073741824, terabyte: 1099511627776
            }
        },
        energy: {
            base: 'joule',
            units: {
                joule: 1, kilojoule: 1000, calorie: 4.184,
                kilocalorie: 4184, 'watt-hour': 3600, kWh: 3600000, BTU: 1055.06
            }
        }
    },

    current: 'length',

    init() {
        Converter.populate('length');
    },

    setCategory(btn, cat) {
        Converter.current = cat;
        document.querySelectorAll('.ccats button').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        Converter.populate(cat);
        Converter.convert();
    },

    populate(cat) {
        const u = Object.keys(Converter.UNITS[cat].units);
        ['cvf', 'cvt'].forEach((id, i) => {
            const sel = document.getElementById(id);
            if (!sel) return;
            sel.innerHTML = u.map(n => `<option>${n}</option>`).join('');
            if (i === 1 && u.length > 1) sel.selectedIndex = 1;
        });
    },

    convert() {
        const v = parseFloat(document.getElementById('cvi')?.value);
        const f = document.getElementById('cvf')?.value;
        const t = document.getElementById('cvt')?.value;
        if (isNaN(v) || !f || !t) return;

        const cat = Converter.UNITS[Converter.current];
        let r;
        if (cat.special) {
            r = cat.convert(v, f, t);
        } else {
            const base = v * cat.units[f];
            r = base / cat.units[t];
        }

        const outEl = document.getElementById('cvo');
        if (outEl) outEl.value = Parser.R4(r);

        const steps = [
            { m: `Converting ${v} ${f} → ${t}`, w: `Working with ${Converter.current} conversion.` },
            cat.special
                ? { m: cat.formula(f, t), w: 'Temperature uses special formulas because the scales have different zero points and step sizes.' }
                : { m: `Step 1: ${v} ${f} × ${cat.units[f]} = ${Parser.R4(v * cat.units[f])} ${cat.base}`, w: `Convert to base unit (${cat.base}) first by multiplying by the conversion factor.` },
            cat.special
                ? { m: `Result: ${Parser.R4(r)} ${t}`, w: 'Apply the formula to get the result.' }
                : { m: `Step 2: ${Parser.R4(v * cat.units[f])} ÷ ${cat.units[t]} = ${Parser.R4(r)} ${t}`, w: 'Then convert from base unit to target unit by dividing.' }
        ];

        document.getElementById('r-conv').innerHTML = Parser.B(
            `${v} ${f} = ${Parser.R4(r)} ${t}`,
            `🔄 ${Converter.current} Conversion:`,
            steps
        );

        const allU = Object.keys(cat.units);
        let tbl = '';
        allU.forEach(u => {
            let cv;
            if (cat.special) cv = Parser.R4(cat.convert(v, f, u));
            else cv = Parser.R4(v * cat.units[f] / cat.units[u]);
            tbl += `<div class="cti"><span class="ctu">${u}</span><span class="ctv">${cv}</span></div>`;
        });
        document.getElementById('cvtbl').innerHTML = tbl;

        History.save('Convert', `${v} ${f}`, `${Parser.R4(r)} ${t}`);
    },

    swap() {
        const f = document.getElementById('cvf');
        const t = document.getElementById('cvt');
        const i = document.getElementById('cvi');
        const o = document.getElementById('cvo');
        if (!f || !t) return;
        [f.value, t.value] = [t.value, f.value];
        if (o.value) i.value = o.value;
        Converter.convert();
    }
};