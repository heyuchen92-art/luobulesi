const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const DB_FILE = path.join(__dirname, 'blox_data.json');

// 锟斤拷锟斤拷烫烫烫 Ã©Â»ËœÃ¨Â®Â¤Ã¦â€¢Â°Ã¦Â Â®
const defaultData = {
  users: [
    { id: 'u_001', email: 'yuchenhe08@gmail.com', password: 'qwer7891', name: 'heyuchen1233', avatarColor: '#00f2fe', friends: [], createdAt: new Date().toISOString() }
  ],
  maps: [
    {
      id: 'map_default',
      name: '官方初始跑酷地图',
      creator: 'heyuchen1233',
      blocks: [ 
        { x: 0, y: -0.5, z: 0, color: '#1e293b', type: 'spawn', scaleX: 20, scaleY: 1, scaleZ: 20 },
        { x: 0, y: 1, z: -15, color: '#4facfe', type: 'normal', scaleX: 4, scaleY: 1, scaleZ: 4 }
      ],
      tools: [
        { id: 't1', name: '新手剑', type: 'melee', damage: 25, color: '#ff0000' }
      ],
      ui: [
        { id: 'ui1', type: 'text', text: '欢迎来到 BloxWeb 多人宇宙！', x: 40, y: 10, color: '#ffffff', fontSize: 24 }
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
function saveDB() { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

// 烫烫烫 登录注册
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: '账号或密码错误 / Error' });
  res.json({ success: true, user: { id: user.id, email: user.email, name: user.name, avatarColor: user.avatarColor } });
});

app.post('/api/register', (req, res) => {
    const newUser = { id: `u_${Date.now()}`, email: req.body.email, password: req.body.password, name: req.body.name, avatarColor: '#4facfe', friends: [] };
    db.users.push(newUser);
    saveDB();
    res.json({ success: true, user: newUser });
});

// 锟斤拷锟斤拷 好友系统
app.get('/api/users/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const results = db.users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
                          .map(u => ({ id: u.id, name: u.name, avatarColor: u.avatarColor }));
  res.json({ success: true, users: results });
});

app.get('/api/friends', (req, res) => {
  const email = req.query.email;
  const user = db.users.find(u => u.email === email);
  if(!user) return res.json({ success: false });
  const friends = (user.friends || []).map(fid => {
      const f = db.users.find(u=>u.id === fid);
      return f ? { id: f.id, name: f.name, avatarColor: f.avatarColor } : null;
  }).filter(Boolean);
  res.json({ success: true, friends });
});

app.post('/api/friends/add', (req, res) => {
  const { userEmail, targetId } = req.body;
  const user = db.users.find(u => u.email === userEmail);
  const target = db.users.find(u => u.id === targetId);
  if(user && target && !user.friends.includes(targetId) && user.id !== targetId) {
      user.friends.push(targetId);
      target.friends.push(user.id);
      saveDB();
      res.json({ success: true, message: '添加成功 / Added' });
  } else {
      res.json({ success: false, message: '无法添加 / Failed' });
  }
});

// 烫烫烫 地图系统
app.get('/api/maps', (req, res) => res.json({ success: true, maps: db.maps }));
app.post('/api/maps', (req, res) => {
  const newMap = { ...req.body, id: `map_${Date.now()}`, createdAt: new Date().toISOString() };
  db.maps.unshift(newMap);
  saveDB();
  io.emit('mapPublished', newMap);
  res.json({ success: true, map: newMap });
});

// 锟斤拷锟斤拷 多人联机 Socket
const players = new Map();
io.on('connection', (socket) => {
  socket.on('joinRoom', (data) => {
    const { mapId, playerInfo } = data;
    if (players.has(socket.id)) socket.leave(players.get(socket.id).room);
    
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

// 解决 status 2 的端口问题 烫烫烫
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`BloxWeb Server running on port ${PORT}`));
