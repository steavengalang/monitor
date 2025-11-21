const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve folder public ke internet
app.use(express.static(path.join(__dirname, 'public')));

// --- DATA SIMULASI ---
// Kita pura-pura punya 4 server
let servers = [
    { id: 'srv-1', name: 'Alpha Node', region: 'SG-1', cpu: 45, ram: 60, status: 'online' },
    { id: 'srv-2', name: 'Beta Core',  region: 'US-East', cpu: 20, ram: 30, status: 'online' },
    { id: 'srv-3', name: 'Gamma DB',   region: 'JP-2', cpu: 10, ram: 85, status: 'online' },
    { id: 'srv-4', name: 'Delta LB',   region: 'ID-JKT', cpu: 5,  ram: 15, status: 'online' }
];

// Fungsi acak angka biar grafik naik turun natural
function fluctuate(val) {
    let change = Math.floor(Math.random() * 10) - 4; 
    let newVal = val + change;
    return Math.max(5, Math.min(95, newVal));
}

io.on('connection', (socket) => {
    // 1. Kirim Data Awal saat user connect
    socket.emit('server-update', servers);

    // 2. Generate Username Acak buat Chat
    const username = `User-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // 3. Handle Chat Message
    socket.on('send-message', (msgText) => {
        io.emit('receive-message', {
            id: socket.id, // Biar tau mana chat sendiri mana orang lain
            user: username,
            text: msgText,
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        });
    });
});

// --- LOOP UPDATE MONITORING ---
// Update data server setiap 2 detik
setInterval(() => {
    servers.forEach(srv => {
        srv.cpu = fluctuate(srv.cpu);
        srv.ram = fluctuate(srv.ram);
    });
    io.emit('server-update', servers);
}, 2000);

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`System Online at port ${PORT}`));
