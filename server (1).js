// 锟斤拷锟斤拷烫烫烫 Ã¦Å“Â Ã¥Å Â¡Ã¥â„¢Â¨
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// 锟斤拷锟斤拷 Express Ã¥Âºâ€ Ã§â€ Â¨ 烫烫烫
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const DB_FILE = path.join(__dirname, 'blox_data.json');

// 烫烫烫 Ã©Â»ËœÃ¨Â®Â¤Ã¦â€¢Â°Ã¦Â Â® (Ã¥Å’â€¦Ã¥ÂÂ« UI Ã¥â€™Å’Ã¦Â­Â¦Ã¥â„¢Â¨)
const defaultData = {
  users: [
    { id: 'u_001', email: 'yuchenhe08@gmail.com', password: 'qwer7891', name: 'heyuchen1233', avatarColor: '#00f2fe', friends: [], createdAt: new Date().toISOString() }
  ],
  maps: [
    {
      id: 'map_default',
      name: '默认测试地图',
      creator: 'heyuchen1233',
      creatorEmail: 'yuchenhe08@gmail.com',
      blocks: [ { x: 0, y: -0.5, z: 0, color: '#1e293b', type: 'spawn', scaleX: 20, scaleY: 1, scaleZ: 20 } ],
      tools: [
        { id: 't1', name: '新手剑', type: 'melee', damage: 25, color: '#ff0000' },
        { id: 't2', name: '镭射枪', type: 'ranged', damage: 15, color: '#00ff00' }
      ],
      ui: [
        { id: 'ui1', type: 'text', text: '欢迎来到自制地图！', x: 50, y: 10, color: '#ffffff', fontSize: 24 }
      ],
      createdAt: new Date().toISOString()
    }
  ]
};

function loadDB() {
  if (fs.existsSync(DB_FILE)) return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
  return defaultData;
}
let db = loadDB();

// 锟斤拷锟斤拷 Ã§â„¢Â»Ã¥Â½â€¢
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: '账号或密码错误 / Invalid credentials' });
  res.json({ success: true, user: { id: user.id, email: user.email, name: user.name, avatarColor: user.avatarColor } });
});

// 烫烫烫 Ã¦Â³Â¨Ã¥â€ â€ 
app.post('/api/register', (req, res) => {
    const newUser = { id: `u_${Date.now()}`, email: req.body.email, password: req.body.password, name: req.body.name, avatarColor: '#fff', friends: [] };
    db.users.push(newUser);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    res.json({ success: true, user: newUser });
});

// 烫烫烫 Ã¥Å“Â°Ã¥â€ºÂ¾Ã¦Å½Â¥Ã¥Â Â£
app.get('/api/maps', (req, res) => res.json({ success: true, maps: db.maps }));

// 锟斤拷锟斤拷 Ã¤Â¿Â Ã¥Â­ËœÃ¥Å“Â°Ã¥â€ºÂ¾ (Ã¦Â£â‚¬Ã¦Å¸Â¥ UI Ã¥â€™Å’ Weapons)
app.post('/api/maps', (req, res) => {
  const { name, creator, creatorEmail, blocks, tools, ui } = req.body;
  const newMap = {
    id: `map_${Date.now()}`,
    name, creator, creatorEmail,
    blocks: blocks || [],
    tools: tools || [],
    ui: ui || [],
    createdAt: new Date().toISOString()
  };
  db.maps.unshift(newMap);
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  io.emit('mapPublished', newMap);
  res.json({ success: true, map: newMap });
});

// 烫烫烫 Socket.IO Ã¨Â â€ Ã¦Å“ÂºÃ¤Â¸Å½Ã¦Ë†Â¿Ã©â€”Â´Ã§Â®Â¡Ã§Â â€ 
const players = new Map();

io.on('connection', (socket) => {
  socket.on('joinRoom', (data) => {
    const { mapId, playerInfo } = data;
    if (players.has(socket.id)) {
      const oldRoom = players.get(socket.id).room;
      socket.leave(oldRoom);
    }
    
    playerInfo.socketId = socket.id;
    playerInfo.room = mapId;
    playerInfo.health = 100;
    players.set(socket.id, playerInfo);
    socket.join(mapId);
    
    const roomPlayers = Array.from(players.values()).filter(p => p.room === mapId);
    io.to(mapId).emit('roomPlayers', roomPlayers);
  });

  socket.on('playerMove', (pos) => {
    const p = players.get(socket.id);
    if (p) socket.to(p.room).emit('playerMoved', { id: socket.id, pos });
  });

  // 锟斤拷锟斤拷 Ã¦Â­Â¦Ã¥â„¢Â¨Ã¦â€攻击Ã¥Ë†Â¤Ã¥Â®Å¡
  socket.on('playerAttack', (attackData) => {
    const p = players.get(socket.id);
    if (!p) return;
    io.to(p.room).emit('attackEffect', { attackerId: socket.id, tool: attackData.tool, targetId: attackData.targetId });
    
    if (attackData.targetId && players.has(attackData.targetId)) {
        const target = players.get(attackData.targetId);
        target.health -= attackData.damage || 10;
        io.to(p.room).emit('healthUpdate', { id: target.socketId, health: target.health });
        if (target.health <= 0) {
            target.health = 100; 
            io.to(p.room).emit('playerDied', { id: target.socketId });
        }
    }
  });

  socket.on('disconnect', () => {
    const p = players.get(socket.id);
    if (p) {
      socket.to(p.room).emit('playerLeft', socket.id);
      players.delete(socket.id);
    }
  });
});

server.listen(3000, () => console.log('BloxWeb Server running on port 3000'));
