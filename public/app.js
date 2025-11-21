const socket = io();

// --- MONITORING LOGIC ---
const grid = document.getElementById('monitor-grid');
const cards = {}; // Cache buat nyimpen referensi elemen

socket.on('server-update', (servers) => {
    servers.forEach(srv => {
        // 1. Kalo kartu belum ada, bikin dulu HTML-nya
        if (!cards[srv.id]) {
            const el = document.createElement('div');
            el.className = 'card';
            el.innerHTML = `
                <h3>${srv.name} <span class="badge">${srv.region}</span></h3>
                <div class="metric">
                    <label><span>CPU</span> <span id="cpu-txt-${srv.id}">0%</span></label>
                    <div class="bar-bg"><div id="cpu-bar-${srv.id}" class="bar-fill"></div></div>
                </div>
                <div class="metric">
                    <label><span>RAM</span> <span id="ram-txt-${srv.id}">0%</span></label>
                    <div class="bar-bg"><div id="ram-bar-${srv.id}" class="bar-fill" style="background: #8b5cf6"></div></div>
                </div>
            `;
            grid.appendChild(el);
            cards[srv.id] = true;
        }

        // 2. Update Angka & Progress Bar
        document.getElementById(`cpu-txt-${srv.id}`).innerText = srv.cpu + '%';
        document.getElementById(`cpu-bar-${srv.id}`).style.width = srv.cpu + '%';
        
        document.getElementById(`ram-txt-${srv.id}`).innerText = srv.ram + '%';
        document.getElementById(`ram-bar-${srv.id}`).style.width = srv.ram + '%';
    });
});

// --- CHAT LOGIC ---
const form = document.getElementById('chat-form');
const input = document.getElementById('msg-input');
const list = document.getElementById('msg-list');

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) {
        socket.emit('send-message', input.value);
        input.value = '';
    }
});

socket.on('receive-message', (data) => {
    const isSelf = data.id === socket.id;
    
    const div = document.createElement('div');
    div.className = `msg-wrapper ${isSelf ? 'self' : 'other'}`;
    
    div.innerHTML = `
        ${!isSelf ? `<span class="sender-name">${data.user}</span>` : ''}
        <div class="msg-bubble">
            ${data.text}
        </div>
    `;
    
    list.appendChild(div);
    list.scrollTop = list.scrollHeight; // Auto scroll ke bawah
});
