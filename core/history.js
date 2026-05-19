const History = {
    KEY: 'mathglass_history',
    MAX: 100,

    save(category, input, result) {
        const all = History.getAll();
        all.unshift({
            id: Date.now(),
            cat: category,
            inp: input,
            res: result,
            time: new Date().toLocaleString(),
            star: false
        });
        if (all.length > History.MAX) all.pop();
        localStorage.setItem(History.KEY, JSON.stringify(all));
        History.updateBadge();
    },

    getAll() {
        try {
            return JSON.parse(localStorage.getItem(History.KEY)) || [];
        } catch {
            return [];
        }
    },

    updateBadge() {
        const b = document.getElementById('hb');
        if (b) b.textContent = History.getAll().length;
    },

    toggle() {
        const d = document.getElementById('drawer');
        d.classList.toggle('show');
        if (d.classList.contains('show')) History.render();
    },

    render() {
        const all = History.getAll();
        const list = document.getElementById('histList');
        if (!list) return;

        if (!all.length) {
            list.innerHTML = '<div class="he">No history yet ✨ Start solving!</div>';
            return;
        }

        list.innerHTML = all.map(i => `
            <div class="hi ${i.star ? 'st' : ''}" id="hi-${i.id}">
                <span class="hic">${i.cat}</span>
                <span class="hie">${i.inp}</span>
                <span class="hia">= ${i.res}</span>
                <span class="hit">${i.time}</span>
                <span class="hib">
                    <button onclick="History.toggleStar(${i.id})" title="Star">${i.star ? '⭐' : '☆'}</button>
                    <button onclick="History.delete(${i.id})" title="Delete">🗑️</button>
                </span>
            </div>
        `).join('');
    },

    toggleStar(id) {
        const all = History.getAll();
        const item = all.find(x => x.id === id);
        if (item) item.star = !item.star;
        localStorage.setItem(History.KEY, JSON.stringify(all));
        History.render();
    },

    delete(id) {
        const filtered = History.getAll().filter(x => x.id !== id);
        localStorage.setItem(History.KEY, JSON.stringify(filtered));
        History.updateBadge();
        History.render();
    },

    clear() {
        if (!confirm('Clear all history? This cannot be undone.')) return;
        localStorage.removeItem(History.KEY);
        History.updateBadge();
        History.render();
    },

    csv() {
        const all = History.getAll();
        if (!all.length) {
            alert('No history to export!');
            return;
        }
        const csv = 'Category,Input,Result,Time,Starred\n' +
            all.map(i => `"${i.cat}","${i.inp}","${i.res}","${i.time}","${i.star ? 'Yes' : 'No'}"`).join('\n');
        const a = document.createElement('a');
        a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
        a.download = `mathglass_history_${Date.now()}.csv`;
        a.click();
    }
};

document.addEventListener('DOMContentLoaded', History.updateBadge);