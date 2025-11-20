const http = require('http');
const fs = require('fs');
const { Server } = require("socket.io");

const httpServer = http.createServer((req, res) => {
    fs.readFile(__dirname + '/index.html', (err, data) => {
        if (err) return res.end('Error loading index.html');
        res.writeHead(200);
        res.end(data);
    });
});

const io = new Server(httpServer);

// A simple object to store usernames: { "socketID": "Username" }
const users = {};

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // 1. Listen for a new user joining
    socket.on('join', (username) => {
        // Save their name
        users[socket.id] = username;
        // Tell everyone else this person joined
        io.emit('chat message', { user: 'System', text: `${username} has joined the chat!` });
    });

    // 2. Listen for chat messages
    socket.on('chat message', (msg) => {
        // Get the username based on the socket ID
        const currentUser = users[socket.id] || 'Anonymous';
        
        // Send the Object { user, text } to everyone
        io.emit('chat message', { user: currentUser, text: msg });
    });

    // 3. Handle disconnect
    socket.on('disconnect', () => {
        const currentUser = users[socket.id];
        if (currentUser) {
            io.emit('chat message', { user: 'System', text: `${currentUser} left.` });
            delete users[socket.id]; // Clean up memory
        }
    });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});