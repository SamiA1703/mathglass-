const Themes = {
    KEY: 'mathglass_theme',

    toggle() {
        document.body.classList.toggle('light');
        const isLight = document.body.classList.contains('light');
        const btn = document.getElementById('themeBtn');
        if (btn) btn.textContent = isLight ? '☀️' : '🌙';
        localStorage.setItem(Themes.KEY, isLight ? 'light' : 'dark');
        Themes.refreshCharts();
    },

    load() {
        const saved = localStorage.getItem(Themes.KEY);
        if (saved === 'light') {
            document.body.classList.add('light');
            const btn = document.getElementById('themeBtn');
            if (btn) btn.textContent = '☀️';
        }
    },

    refreshCharts() {
        if (typeof Grapher !== 'undefined' && Grapher.state.exprs.length) {
            Grapher.draw();
        }
        const sdt = document.getElementById('sdt');
        if (sdt && document.getElementById('p-stat')?.classList.contains('on')) {
            const r = document.getElementById('r-st1');
            if (r && r.innerHTML.trim()) Stats.descriptive();
        }
    }
};

document.addEventListener('DOMContentLoaded', Themes.load);