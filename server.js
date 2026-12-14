/ 烫烫烫锟斤拷锟斤拷 Ã¦Å“Â Ã¥Å Â¡Ã¥â„¢Â¨Ã¦Â Â¸Ã¥Â¿Æ’
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const DB_FILE = path.join(__dirname, 'blox_data.json');

// 锟斤拷锟斤拷烫烫烫 Ã©Â»ËœÃ¨Â®Â¤Ã¦â€¢Â°Ã¦Â Â®Ã¥Âºâ€œ
const defaultData = {
  users: [
    {
      id: 'u_001',
      email: 'yuchenhe08@gmail.com',
      password: 'qwer7891',
      name: 'heyuchen1233',
      avatarColor: '#00f2fe',
      friends: [],
      createdAt: '2026-01-01T00:00:00.000Z'
    }
  ],
  maps: [
    {
      id: 'map_default',
      name: '霓虹天空跑酷 (Neon Sky Parkour)',
      creator: 'heyuchen1233',
      creatorEmail: 'yuchenhe08@gmail.com',
      blocks: [
        { x: 0, y: -0.5, z: 0, color: '#1e293b', type: 'spawn', scaleX: 16, scaleY: 1, scaleZ: 16 },
        { x: 0, y: 0.5, z: -12, color: '#00f2fe', type: 'normal', scaleX: 4, scaleY: 1, scaleZ: 4 },
        { x: 3, y: 1.5, z: -18, color: '#4facfe', type: 'normal', scaleX: 4, scaleY: 1, scaleZ: 4 },
        { x: 0, y: 2.5, z: -24, color: '#43e97b', type: 'jumppad', scaleX: 4, scaleY: 1, scaleZ: 4 },
        { x: 0, y: 7.5, z: -33, color: '#f093fb', type: 'normal', scaleX: 5, scaleY: 1, scaleZ: 5 },
        { x: -3, y: 8.5, z: -40, color: '#ff4757', type: 'lava', scaleX: 3, scaleY: 1, scaleZ: 3 },
        { x: 2, y: 8.5, z: -40, color: '#38bdf8', type: 'normal', scaleX: 3, scaleY: 1, scaleZ: 3 },
        { x: 0, y: 9.5, z: -48, color: '#fee140', type: 'goal', scaleX: 6, scaleY: 1, scaleZ: 6 }
      ],
      tools: [
        { id: 't1', name: '光子剑', type: 'melee', damage: 25, color: '#00f2fe' },
        { id: 't2', name: '脉冲枪', type: 'ranged', damage: 20, color: '#f093fb' }
      ],
      ui: [
        { id: 'ui1', type: 'text', text: '欢迎来到 BloxWeb 多人宇宙！跳跃前往黄色终点！', x: 50, y: 8, color: '#ffffff', fontSize: 20 }
      ],
      createdAt: '2026-01-01T00:00:00.000Z'
    }
  ]
};

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      if (!parsed.users || !parsed.users.some(u => u.email === 'yuchenhe08@gmail.com')) {
        parsed.users = [...defaultData.users, ...(parsed.users || [])];
      }
      if (!parsed.maps || parsed.maps.length === 0) {
        parsed.maps = defaultData.maps;
      }
      return parsed;
    }
  } catch (e) {
    console.error('DB load error:', e);
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
  return JSON.parse(JSON.stringify(defaultData));
}

let db = loadDB();
function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('DB save error:', e);
  }
}

// 烫烫烫 Ã¦Â Â¹Ã¨Â·Â¯Ã§â€ Â±Ã¥Â Â¥Ã¥ÂºÂ·Ã¦Â£â‚¬Ã¦Å¸Â¥
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'BloxWeb Multi-Universe Server', onlinePlayers: players.size });
});

// 烫烫烫 Ã§â„¢Â»Ã¥Â½â€¢Ã¤Â¸Å½Ã¦Â³Â¨Ã¥â€ â€ 
app.post('/api/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';
  const user = db.users.find(u => u.email.toLowerCase() === email);
  if (!user) {
    return res.status(404).json({ success: false, message: '账号不存在 / Account not found' });
  }
  if (user.password !== password) {
    return res.status(401).json({ success: false, message: '密码错误，禁止登录 / Incorrect password' });
  }
  res.json({
    success: true,
    user: { id: user.id, email: user.email, name: user.name, avatarColor: user.avatarColor }
  });
});

app.post('/api/register', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';
  const name = (req.body.name || '').trim();
  if (!email || !password || !name) {
    return res.status(400).json({ success: false, message: '请填写完整信息 / All fields required' });
  }
  if (db.users.some(u => u.email.toLowerCase() === email)) {
    return res.status(409).json({ success: false, message: '该邮箱已注册 / Email already exists' });
  }
  const palette = ['#00f2fe', '#4facfe', '#f093fb', '#43e97b', '#fa709a', '#fee140'];
  const newUser = {
    id: `u_${Date.now()}`,
    email,
    password,
    name,
    avatarColor: palette[Math.floor(Math.random() * palette.length)],
    friends: [],
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  saveDB();
  res.json({
    success: true,
    user: { id: newUser.id, email: newUser.email, name: newUser.name, avatarColor: newUser.avatarColor }
  });
});

// 锟斤拷锟斤拷 Ã¥Â¥Â½Ã¥Â Â‹Ã§Â³Â»Ã§Â»Å¸
app.get('/api/users/search', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  const results = db.users
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .map(u => ({
      id: u.id,
      name: u.name,
      avatarColor: u.avatarColor,
      online: Array.from(players.values()).some(p => p.email === u.email)
    }));
  res.json({ success: true, users: results });
});

app.get('/api/friends', (req, res) => {
  const email = (req.query.email || '').trim().toLowerCase();
  const user = db.users.find(u => u.email.toLowerCase() === email);
  if (!user) return res.json({ success: false, friends: [] });
  const friends = (user.friends || [])
    .map(fid => {
      const f = db.users.find(u => u.id === fid);
      if (!f) return null;
      const activePlayer = Array.from(players.values()).find(p => p.email === f.email);
      return {
        id: f.id,
        name: f.name,
        avatarColor: f.avatarColor,
        online: !!activePlayer,
        currentMapId: activePlayer && activePlayer.room !== 'lobby' ? activePlayer.room : null
      };
    })
    .filter(Boolean);
  res.json({ success: true, friends });
});

app.post('/api/friends/add', (req, res) => {
  const userEmail = (req.body.userEmail || '').trim().toLowerCase();
  const targetId = req.body.targetId;
  const user = db.users.find(u => u.email.toLowerCase() === userEmail);
  const target = db.users.find(u => u.id === targetId);
  if (user && target && user.id !== targetId) {
    user.friends = user.friends || [];
    target.friends = target.friends || [];
    if (!user.friends.includes(targetId)) user.friends.push(targetId);
    if (!target.friends.includes(user.id)) target.friends.push(user.id);
    saveDB();
    res.json({ success: true, message: `已添加 ${target.name} 为好友 / Friend added!` });
  } else {
    res.json({ success: false, message: '无法添加该玩家 / Cannot add player' });
  }
});

// 烫烫烫 Ã¥Å“Â°Ã¥â€ºÂ¾Ã¦Å½Â¥Ã¥Â Â£
app.get('/api/maps', (req, res) => {
  const mapsWithCounts = db.maps.map(m => ({
    ...m,
    onlineCount: Array.from(players.values()).filter(p => p.room === m.id).length
  }));
  res.json({ success: true, maps: mapsWithCounts });
});

app.post('/api/maps', (req, res) => {
  const body = req.body || {};
  const mapId = body.id && body.id !== 'map_local' && !body.id.startsWith('map_new_') ? body.id : `map_${Date.now()}`;
  const existingIdx = db.maps.findIndex(m => m.id === mapId);
  const savedMap = {
    id: mapId,
    name: body.name || '未命名自制地图',
    creator: body.creator || 'Player',
    creatorEmail: body.creatorEmail || '',
    blocks: Array.isArray(body.blocks) ? body.blocks : [],
    tools: Array.isArray(body.tools) ? body.tools : [],
    ui: Array.isArray(body.ui) ? body.ui : [],
    createdAt: new Date().toISOString()
  };

  if (existingIdx >= 0 && body.overwrite) {
    db.maps[existingIdx] = savedMap;
  } else {
    savedMap.id = `map_${Date.now()}`;
    db.maps.unshift(savedMap);
  }
  saveDB();
  io.emit('mapPublished', savedMap);
  res.json({ success: true, map: savedMap });
});

// 锟斤拷锟斤拷 Ã¥Â¤Å¡Ã¤ÂºÂºÃ¨Â â€ Ã¦Å“ÂºÃ¦Ë†Â¿Ã©â€”Â´Ã¥Â Å’Ã¦Â­Â¥ Socket
const players = new Map();

io.on('connection', (socket) => {
  socket.on('joinRoom', (data) => {
    const mapId = String((data && data.mapId) || 'lobby').trim();
    const info = (data && data.playerInfo) || {};

    if (players.has(socket.id)) {
      const oldRoom = players.get(socket.id).room;
      if (oldRoom && oldRoom !== mapId) {
        socket.leave(oldRoom);
        io.to(oldRoom).emit('playerLeft', socket.id);
        const oldRoomPlayers = Array.from(players.values()).filter(p => p.room === oldRoom && p.socketId !== socket.id);
        io.to(oldRoom).emit('roomPlayers', oldRoomPlayers);
      }
    }

    const playerState = {
      socketId: socket.id,
      name: info.name || 'Player',
      email: info.email || '',
      avatarColor: info.avatarColor || '#00f2fe',
      room: mapId,
      health: 100,
      x: typeof info.x === 'number' ? info.x : 0,
      y: typeof info.y === 'number' ? info.y : 2,
      z: typeof info.z === 'number' ? info.z : 0,
      rotY: typeof info.rotY === 'number' ? info.rotY : 0
    };

    players.set(socket.id, playerState);
    socket.join(mapId);

    const roomPlayers = Array.from(players.values()).filter(p => p.room === mapId);
    io.to(mapId).emit('roomPlayers', roomPlayers);
  });

  socket.on('playerMove', (pos) => {
    const p = players.get(socket.id);
    if (p && pos) {
      p.x = pos.x;
      p.y = pos.y;
      p.z = pos.z;
      p.rotY = pos.rotY || 0;
      socket.to(p.room).emit('playerMoved', {
        id: socket.id,
        pos: { x: p.x, y: p.y, z: p.z, rotY: p.rotY }
      });
    }
  });

  socket.on('roomChat', (text) => {
    const p = players.get(socket.id);
    if (!p || !text) return;
    io.to(p.room).emit('roomChatMessage', {
      sender: p.name,
      color: p.avatarColor,
      text: String(text).slice(0, 150)
    });
  });

  socket.on('playerAttack', (attackData) => {
    const p = players.get(socket.id);
    if (!p) return;
    io.to(p.room).emit('attackEffect', {
      attackerId: socket.id,
      tool: attackData.tool,
      targetId: attackData.targetId,
      startPos: attackData.startPos,
      endPos: attackData.endPos
    });
    if (attackData.targetId && players.has(attackData.targetId)) {
      const target = players.get(attackData.targetId);
      target.health -= Number(attackData.damage) || 15;
      io.to(p.room).emit('healthUpdate', { id: target.socketId, health: target.health });
      if (target.health <= 0) {
        target.health = 100;
        io.to(p.room).emit('playerDied', { id: target.socketId, killerName: p.name });
      }
    }
  });

  socket.on('disconnect', () => {
    const p = players.get(socket.id);
    if (p) {
      const room = p.room;
      players.delete(socket.id);
      io.to(room).emit('playerLeft', socket.id);
      const roomPlayers = Array.from(players.values()).filter(pl => pl.room === room);
      io.to(room).emit('roomPlayers', roomPlayers);
    }
  });
});

// 烫烫烫 Ã§Â«Â¯Ã¥Â Â£Ã§Â»â€˜Ã¥Â®Å¡
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`BloxWeb Server running on port ${PORT}`));
