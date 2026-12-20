import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import json2csv from 'json2csv';
const { Parser } = json2csv;
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync, existsSync } from 'fs';
import db from './database.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'farm-secret-key-change-in-production';
const PORT = process.env.PORT || 3001;

// Auto-seed if database is empty (first deploy)
const adminCount = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
if (adminCount === 0) {
  console.log('Empty database detected — seeding default data...');
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admins (email, password, name) VALUES (?, ?, ?)').run('admin@farm.com', hash, 'Farm Admin');
  db.prepare('INSERT INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)').run('Room 1', 500, 480, 'Layer', '24 weeks');
  db.prepare('INSERT INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)').run('Room 2', 500, 450, 'Layer', '18 weeks');
  db.prepare('INSERT INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)').run('Room 3', 300, 290, 'Broiler', '6 weeks');
  db.prepare('INSERT INTO workers (name, username, pin) VALUES (?, ?, ?)').run('Kwame', 'kwame', '1234');
  db.prepare('INSERT INTO workers (name, username, pin) VALUES (?, ?, ?)').run('Ama', 'ama', '5678');
  const kwame = db.prepare('SELECT id FROM workers WHERE username = ?').get('kwame');
  const ama = db.prepare('SELECT id FROM workers WHERE username = ?').get('ama');
  const rooms = db.prepare('SELECT id FROM rooms').all();
  if (kwame && rooms.length >= 2) {
    db.prepare('INSERT INTO room_assignments (worker_id, room_id) VALUES (?, ?)').run(kwame.id, rooms[0].id);
    db.prepare('INSERT INTO room_assignments (worker_id, room_id) VALUES (?, ?)').run(kwame.id, rooms[1].id);
  }
  if (ama && rooms.length >= 3) {
    db.prepare('INSERT INTO room_assignments (worker_id, room_id) VALUES (?, ?)').run(ama.id, rooms[2].id);
  }
  db.prepare('INSERT INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)').run('Batch 1', 'Isa Brown', 'layer', 'Room 1', '2026-06-15', 480);
  db.prepare('INSERT INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)').run('Batch 2', 'Isa Brown', 'layer', 'Room 2', '2026-08-01', 450);
  db.prepare('INSERT INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)').run('Batch 3', 'Cobb 500', 'broiler', 'Room 3', '2026-11-20', 290);
  console.log('Seeded: admin@farm.com/admin123, workers: kwame/1234, ama/5678');
}

const uploadsDir = join(__dirname, 'uploads');
if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const frontendDist = join(__dirname, '..', 'frontend', 'dist');
if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
}

// --- Auth Middleware ---
function authMiddleware(role) {
  return (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token provided' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (role && decoded.role !== role) return res.status(403).json({ error: 'Forbidden' });
      req.user = decoded;
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

// --- Admin Auth ---
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: admin.id, role: 'admin', name: admin.name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: admin.id, name: admin.name, role: 'admin', avatar: admin.avatar || '' } });
});

const isValidAvatar = (avatar) => avatar === '' || /^[a-z-]{1,30}\/[A-Za-z0-9]{1,30}$/.test(avatar);

app.get('/api/admin/profile', authMiddleware('admin'), (req, res) => {
  const admin = db.prepare('SELECT id, name, email, avatar FROM admins WHERE id = ?').get(req.user.id);
  if (!admin) return res.status(404).json({ error: 'Admin not found' });
  res.json(admin);
});

app.put('/api/admin/profile', authMiddleware('admin'), (req, res) => {
  const { name, email, avatar = '', current_password, new_password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.user.id);
  if (!admin) return res.status(404).json({ error: 'Admin not found' });
  if (!name?.trim() || !email?.trim()) return res.status(400).json({ error: 'Name and email are required' });
  if (!isValidAvatar(avatar)) return res.status(400).json({ error: 'Invalid avatar' });

  let password = admin.password;
  if (new_password) {
    if (new_password.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });
    if (!current_password || !bcrypt.compareSync(current_password, admin.password)) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    password = bcrypt.hashSync(new_password, 10);
  }
  try {
    db.prepare('UPDATE admins SET name=?, email=?, avatar=?, password=? WHERE id=?')
      .run(name.trim(), email.trim(), avatar, password, admin.id);
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'Email already in use' });
    throw e;
  }
  const token = jwt.sign({ id: admin.id, role: 'admin', name: name.trim() }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: admin.id, name: name.trim(), role: 'admin', avatar } });
});

app.post('/api/admin/register', (req, res) => {
  const { email, password, name } = req.body;
  const existing = db.prepare('SELECT id FROM admins LIMIT 1').get();
  if (existing) return res.status(400).json({ error: 'Admin already exists. Use login.' });
  const hashed = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO admins (email, password, name) VALUES (?, ?, ?)').run(email, hashed, name);
  const token = jwt.sign({ id: result.lastInsertRowid, role: 'admin', name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: result.lastInsertRowid, name, role: 'admin' } });
});

// --- Worker Auth ---
app.post('/api/worker/login', (req, res) => {
  const { username, pin } = req.body;
  const worker = db.prepare('SELECT * FROM workers WHERE username = ? AND active = 1').get(username);
  if (!worker || worker.pin !== pin) {
    return res.status(401).json({ error: 'Invalid username or PIN' });
  }
  const rooms = db.prepare(`
    SELECT r.id, r.name, r.flock_type, r.current_bird_count
    FROM rooms r
    JOIN room_assignments ra ON ra.room_id = r.id
    WHERE ra.worker_id = ? AND r.active = 1
  `).all(worker.id);
  const token = jwt.sign({ id: worker.id, role: 'worker', name: worker.name }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, user: { id: worker.id, name: worker.name, role: 'worker', avatar: worker.avatar || '', rooms } });
});

// --- Room Management (Admin) ---
app.get('/api/rooms', authMiddleware(), (req, res) => {
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY active DESC, name ASC').all();
  res.json(rooms);
});

app.post('/api/rooms', authMiddleware('admin'), (req, res) => {
  const { name, bird_capacity, current_bird_count, flock_type, flock_age } = req.body;
  const result = db.prepare(
    'INSERT INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)'
  ).run(name, bird_capacity || 0, current_bird_count || 0, flock_type || '', flock_age || '');
  res.json({ id: result.lastInsertRowid, name, bird_capacity, current_bird_count, flock_type, flock_age, active: 1 });
});

app.put('/api/rooms/:id', authMiddleware('admin'), (req, res) => {
  const { name, bird_capacity, current_bird_count, flock_type, flock_age, active } = req.body;
  db.prepare(
    'UPDATE rooms SET name=?, bird_capacity=?, current_bird_count=?, flock_type=?, flock_age=?, active=? WHERE id=?'
  ).run(name, bird_capacity || 0, current_bird_count || 0, flock_type || '', flock_age || '', active ?? 1, req.params.id);
  res.json({ success: true });
});

// --- Worker Management (Admin) ---
app.get('/api/workers', authMiddleware('admin'), (req, res) => {
  const workers = db.prepare('SELECT id, name, username, avatar, active, created_at FROM workers ORDER BY active DESC, name ASC').all();
  const assignments = db.prepare('SELECT ra.worker_id, ra.room_id, r.name as room_name FROM room_assignments ra JOIN rooms r ON r.id = ra.room_id').all();
  const workerMap = workers.map(w => ({
    ...w,
    rooms: assignments.filter(a => a.worker_id === w.id).map(a => ({ id: a.room_id, name: a.room_name }))
  }));
  res.json(workerMap);
});

app.post('/api/workers', authMiddleware('admin'), (req, res) => {
  const { name, username, pin, avatar = '' } = req.body;
  if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
    return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
  }
  if (!isValidAvatar(avatar)) return res.status(400).json({ error: 'Invalid avatar' });
  try {
    const result = db.prepare('INSERT INTO workers (name, username, pin, avatar) VALUES (?, ?, ?, ?)').run(name, username, pin, avatar);
    res.json({ id: result.lastInsertRowid, name, username, avatar, active: 1, rooms: [] });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'Username already exists' });
    throw e;
  }
});

app.put('/api/workers/:id', authMiddleware('admin'), (req, res) => {
  const { name, username, pin, active, avatar } = req.body;
  if (pin !== undefined && (pin.length !== 4 || !/^\d{4}$/.test(pin))) {
    return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
  }
  if (avatar !== undefined && !isValidAvatar(avatar)) return res.status(400).json({ error: 'Invalid avatar' });
  // An omitted avatar or PIN keeps the stored one
  db.prepare('UPDATE workers SET name=?, username=?, pin=COALESCE(?, pin), avatar=COALESCE(?, avatar), active=? WHERE id=?')
    .run(name, username, pin || null, avatar ?? null, active ?? 1, req.params.id);
  res.json({ success: true });
});

// --- Room Assignments (Admin) ---
app.post('/api/assignments', authMiddleware('admin'), (req, res) => {
  const { worker_id, room_ids } = req.body;
  db.prepare('DELETE FROM room_assignments WHERE worker_id = ?').run(worker_id);
  const insert = db.prepare('INSERT INTO room_assignments (worker_id, room_id) VALUES (?, ?)');
  const insertMany = db.transaction((ids) => {
    for (const rid of ids) insert.run(worker_id, rid);
  });
  insertMany(room_ids);
  res.json({ success: true });
});

// --- Daily Logs ---
app.post('/api/logs', authMiddleware('worker'), upload.single('photo'), (req, res) => {
  const data = req.body;
  const workerId = req.user.id;

  const assigned = db.prepare(
    'SELECT 1 FROM room_assignments WHERE worker_id = ? AND room_id = ?'
  ).get(workerId, data.room_id);
  if (!assigned) return res.status(403).json({ error: 'You are not assigned to this room' });

  const eggTotal = (parseInt(data.egg_trays) || 0) * 30 + (parseInt(data.egg_loose) || 0);

  const deadBirds = parseInt(data.dead_birds) || 0;

  const insertLog = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO daily_logs (
        room_id, worker_id, shift, log_date,
        egg_trays, egg_loose, egg_total, eggs_good, eggs_dirty,
        broken_eggs, broken_reasons,
        dead_birds, mortality_causes,
        feed_bags, feed_kg, feed_type,
        water_checked, water_liters, water_type,
        sick_birds, sick_symptoms,
        medication_given, medication_name, medication_dosage,
        litter_condition, ventilation,
        notes, photo_path
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.room_id, workerId, data.shift, data.log_date,
      parseInt(data.egg_trays) || 0, parseInt(data.egg_loose) || 0, eggTotal,
      parseInt(data.eggs_good) || 0, parseInt(data.eggs_dirty) || 0,
      parseInt(data.broken_eggs) || 0, data.broken_reasons || '[]',
      deadBirds, data.mortality_causes || '[]',
      parseFloat(data.feed_bags) || 0, parseFloat(data.feed_kg) || 0, data.feed_type || '',
      data.water_checked ? 1 : 0, parseFloat(data.water_liters) || 0, data.water_type || 'clean',
      parseInt(data.sick_birds) || 0, data.sick_symptoms || '',
      data.medication_given ? 1 : 0, data.medication_name || '', data.medication_dosage || '',
      data.litter_condition || '', data.ventilation || '',
      data.notes || '', req.file ? `/uploads/${req.file.filename}` : ''
    );

    if (deadBirds > 0) {
      db.prepare(
        'UPDATE rooms SET current_bird_count = MAX(0, current_bird_count - ?) WHERE id = ?'
      ).run(deadBirds, data.room_id);
    }

    return result;
  });

  const result = insertLog();
  res.json({ id: result.lastInsertRowid, egg_total: eggTotal });
});

app.post('/api/logs/sync', authMiddleware('worker'), (req, res) => {
  const logs = req.body.logs;
  if (!Array.isArray(logs)) return res.status(400).json({ error: 'Expected logs array' });

  const workerId = req.user.id;
  const assignedRooms = db.prepare(
    'SELECT room_id FROM room_assignments WHERE worker_id = ?'
  ).all(workerId).map(r => r.room_id);

  const insert = db.prepare(`
    INSERT INTO daily_logs (
      room_id, worker_id, shift, log_date,
      egg_trays, egg_loose, egg_total, eggs_good, eggs_dirty,
      broken_eggs, broken_reasons,
      dead_birds, mortality_causes,
      feed_bags, feed_kg, feed_type,
      water_checked, water_liters, water_type,
      sick_birds, sick_symptoms,
      medication_given, medication_name, medication_dosage,
      litter_condition, ventilation,
      notes, photo_path
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const updateBirdCount = db.prepare(
    'UPDATE rooms SET current_bird_count = MAX(0, current_bird_count - ?) WHERE id = ?'
  );

  const syncMany = db.transaction((entries) => {
    let synced = 0;
    for (const d of entries) {
      if (!assignedRooms.includes(parseInt(d.room_id))) continue;
      const eggTotal = (parseInt(d.egg_trays) || 0) * 30 + (parseInt(d.egg_loose) || 0);
      const deadBirds = parseInt(d.dead_birds) || 0;
      insert.run(
        d.room_id, workerId, d.shift, d.log_date,
        parseInt(d.egg_trays) || 0, parseInt(d.egg_loose) || 0, eggTotal,
        parseInt(d.eggs_good) || 0, parseInt(d.eggs_dirty) || 0,
        parseInt(d.broken_eggs) || 0, d.broken_reasons || '[]',
        deadBirds, d.mortality_causes || '[]',
        parseFloat(d.feed_bags) || 0, parseFloat(d.feed_kg) || 0, d.feed_type || '',
        d.water_checked ? 1 : 0, parseFloat(d.water_liters) || 0, d.water_type || 'clean',
        parseInt(d.sick_birds) || 0, d.sick_symptoms || '',
        d.medication_given ? 1 : 0, d.medication_name || '', d.medication_dosage || '',
        d.litter_condition || '', d.ventilation || '',
        d.notes || '', d.photo_path || ''
      );
      if (deadBirds > 0) {
        updateBirdCount.run(deadBirds, d.room_id);
      }
      synced++;
    }
    return synced;
  });

  const count = syncMany(logs);
  res.json({ synced: count });
});

// --- Edit a log (worker can edit their own) ---
app.put('/api/logs/:id', authMiddleware('worker'), (req, res) => {
  const log = db.prepare('SELECT * FROM daily_logs WHERE id = ?').get(req.params.id);
  if (!log) return res.status(404).json({ error: 'Log not found' });
  if (log.worker_id !== req.user.id) return res.status(403).json({ error: 'You can only edit your own logs' });

  const data = req.body;
  const newDeadBirds = parseInt(data.dead_birds) || 0;
  const oldDeadBirds = log.dead_birds || 0;
  const deadDiff = newDeadBirds - oldDeadBirds;
  const eggTotal = (parseInt(data.egg_trays) || 0) * 30 + (parseInt(data.egg_loose) || 0);

  const updateLog = db.transaction(() => {
    db.prepare(`
      UPDATE daily_logs SET
        shift=?, egg_trays=?, egg_loose=?, egg_total=?, eggs_good=?, eggs_dirty=?,
        broken_eggs=?, broken_reasons=?,
        dead_birds=?, mortality_causes=?,
        feed_bags=?, feed_kg=?, feed_type=?,
        water_checked=?, water_liters=?, water_type=?,
        sick_birds=?, sick_symptoms=?,
        medication_given=?, medication_name=?, medication_dosage=?,
        litter_condition=?, ventilation=?, notes=?
      WHERE id=?
    `).run(
      data.shift || log.shift,
      parseInt(data.egg_trays) || 0, parseInt(data.egg_loose) || 0, eggTotal,
      parseInt(data.eggs_good) || 0, parseInt(data.eggs_dirty) || 0,
      parseInt(data.broken_eggs) || 0, data.broken_reasons || '[]',
      newDeadBirds, data.mortality_causes || '[]',
      parseFloat(data.feed_bags) || 0, parseFloat(data.feed_kg) || 0, data.feed_type || '',
      data.water_checked ? 1 : 0, parseFloat(data.water_liters) || 0, data.water_type || 'clean',
      parseInt(data.sick_birds) || 0, data.sick_symptoms || '',
      data.medication_given ? 1 : 0, data.medication_name || '', data.medication_dosage || '',
      data.litter_condition || '', data.ventilation || '', data.notes || '',
      req.params.id
    );

    if (deadDiff !== 0) {
      db.prepare(
        'UPDATE rooms SET current_bird_count = MAX(0, current_bird_count - ?) WHERE id = ?'
      ).run(deadDiff, log.room_id);
    }
  });

  updateLog();
  res.json({ success: true, egg_total: eggTotal });
});

// --- Delete a log (worker can delete their own) ---
app.delete('/api/logs/:id', authMiddleware('worker'), (req, res) => {
  const log = db.prepare('SELECT * FROM daily_logs WHERE id = ?').get(req.params.id);
  if (!log) return res.status(404).json({ error: 'Log not found' });
  if (log.worker_id !== req.user.id) return res.status(403).json({ error: 'You can only delete your own logs' });

  const deleteLog = db.transaction(() => {
    if (log.dead_birds > 0) {
      db.prepare(
        'UPDATE rooms SET current_bird_count = current_bird_count + ? WHERE id = ?'
      ).run(log.dead_birds, log.room_id);
    }
    db.prepare('DELETE FROM daily_logs WHERE id = ?').run(req.params.id);
  });

  deleteLog();
  res.json({ success: true });
});

app.get('/api/logs', authMiddleware(), (req, res) => {
  const { date, room_id, worker_id, start_date, end_date } = req.query;
  let sql = `
    SELECT dl.*, r.name as room_name, w.name as worker_name, w.avatar as worker_avatar
    FROM daily_logs dl
    JOIN rooms r ON r.id = dl.room_id
    JOIN workers w ON w.id = dl.worker_id
    WHERE 1=1
  `;
  const params = [];

  if (req.user.role === 'worker') {
    const assignedRooms = db.prepare(
      'SELECT room_id FROM room_assignments WHERE worker_id = ?'
    ).all(req.user.id).map(r => r.room_id);
    if (assignedRooms.length === 0) return res.json([]);
    sql += ` AND dl.room_id IN (${assignedRooms.map(() => '?').join(',')})`;
    params.push(...assignedRooms);
  }

  if (date) { sql += ' AND dl.log_date = ?'; params.push(date); }
  if (room_id) { sql += ' AND dl.room_id = ?'; params.push(room_id); }
  if (worker_id) { sql += ' AND dl.worker_id = ?'; params.push(worker_id); }
  if (start_date) { sql += ' AND dl.log_date >= ?'; params.push(start_date); }
  if (end_date) { sql += ' AND dl.log_date <= ?'; params.push(end_date); }

  sql += ' ORDER BY dl.submitted_at DESC LIMIT 500';
  const logs = db.prepare(sql).all(...params);
  res.json(logs);
});

// --- Export CSV (Admin) ---
app.get('/api/logs/export', authMiddleware('admin'), (req, res) => {
  const { start_date, end_date, room_id, worker_id } = req.query;
  let sql = `
    SELECT dl.log_date, r.name as room_name, w.name as worker_name, dl.shift,
           dl.egg_trays, dl.egg_loose, dl.egg_total, dl.eggs_good, dl.eggs_dirty,
           dl.broken_eggs, dl.broken_reasons,
           dl.dead_birds, dl.mortality_causes,
           dl.feed_bags, dl.feed_kg, dl.feed_type,
           dl.water_checked, dl.water_liters, dl.water_type,
           dl.sick_birds, dl.sick_symptoms,
           dl.medication_given, dl.medication_name, dl.medication_dosage,
           dl.litter_condition, dl.ventilation,
           dl.notes, dl.submitted_at
    FROM daily_logs dl
    JOIN rooms r ON r.id = dl.room_id
    JOIN workers w ON w.id = dl.worker_id
    WHERE 1=1
  `;
  const params = [];
  if (start_date) { sql += ' AND dl.log_date >= ?'; params.push(start_date); }
  if (end_date) { sql += ' AND dl.log_date <= ?'; params.push(end_date); }
  if (room_id) { sql += ' AND dl.room_id = ?'; params.push(room_id); }
  if (worker_id) { sql += ' AND dl.worker_id = ?'; params.push(worker_id); }
  sql += ' ORDER BY dl.log_date DESC, dl.submitted_at DESC';

  const logs = db.prepare(sql).all(...params);
  try {
    const parser = new Parser();
    const csv = parser.parse(logs);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=farm-logs.csv');
    res.send(csv);
  } catch {
    res.setHeader('Content-Type', 'text/csv');
    res.send('No data');
  }
});

// --- Dashboard Stats (Admin) ---
app.get('/api/stats', authMiddleware('admin'), (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const todayLogs = db.prepare('SELECT COUNT(*) as count FROM daily_logs WHERE log_date = ?').get(today);
  const todayEggs = db.prepare('SELECT COALESCE(SUM(egg_total),0) as total FROM daily_logs WHERE log_date = ?').get(today);
  const todayMortality = db.prepare('SELECT COALESCE(SUM(dead_birds),0) as total FROM daily_logs WHERE log_date = ?').get(today);
  const todayFeed = db.prepare('SELECT COALESCE(SUM(feed_kg),0) as total FROM daily_logs WHERE log_date = ?').get(today);
  const todayBroken = db.prepare('SELECT COALESCE(SUM(broken_eggs),0) as total FROM daily_logs WHERE log_date = ?').get(today);
  const totalRooms = db.prepare('SELECT COUNT(*) as count FROM rooms WHERE active = 1').get();
  const totalWorkers = db.prepare('SELECT COUNT(*) as count FROM workers WHERE active = 1').get();
  const totalBirds = db.prepare('SELECT COALESCE(SUM(current_bird_count),0) as total FROM rooms WHERE active = 1').get();

  const shiftBreakdown = db.prepare(`
    SELECT shift, COALESCE(SUM(egg_total),0) as eggs
    FROM daily_logs WHERE log_date = ? GROUP BY shift
  `).all(today);

  const layRate = totalBirds.total > 0
    ? ((todayEggs.total / totalBirds.total) * 100).toFixed(1)
    : '0.0';

  res.json({
    today_logs: todayLogs.count,
    today_eggs: todayEggs.total,
    today_mortality: todayMortality.total,
    today_feed: todayFeed.total,
    today_broken: todayBroken.total,
    active_rooms: totalRooms.count,
    active_workers: totalWorkers.count,
    total_birds: totalBirds.total,
    lay_rate: parseFloat(layRate),
    shift_breakdown: shiftBreakdown
  });
});

// --- 7-Day Chart Data (Admin) ---
app.get('/api/stats/chart', authMiddleware('admin'), (req, res) => {
  const rows = db.prepare(`
    SELECT log_date,
      COALESCE(SUM(egg_total),0) as eggs,
      COALESCE(SUM(dead_birds),0) as mortality,
      COALESCE(SUM(feed_kg),0) as feed,
      COALESCE(SUM(broken_eggs),0) as broken
    FROM daily_logs
    WHERE log_date >= date('now', '-6 days')
    GROUP BY log_date
    ORDER BY log_date ASC
  `).all();

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const existing = rows.find(r => r.log_date === dateStr);
    days.push({
      date: dateStr,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      eggs: existing?.eggs || 0,
      mortality: existing?.mortality || 0,
      feed: existing?.feed || 0,
      broken: existing?.broken || 0
    });
  }
  res.json(days);
});

// --- Eggs by Worker (Admin) ---
app.get('/api/stats/workers', authMiddleware('admin'), (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const rows = db.prepare(`
    SELECT w.name as worker_name, w.avatar as worker_avatar, dl.shift,
      COALESCE(SUM(dl.egg_total),0) as eggs,
      COALESCE(SUM(dl.dead_birds),0) as mortality,
      COUNT(*) as logs
    FROM daily_logs dl
    JOIN workers w ON w.id = dl.worker_id
    WHERE dl.log_date = ?
    GROUP BY dl.worker_id, dl.shift
    ORDER BY w.name, dl.shift
  `).all(today);

  const grouped = {};
  for (const row of rows) {
    if (!grouped[row.worker_name]) {
      grouped[row.worker_name] = { worker: row.worker_name, avatar: row.worker_avatar || '', total_eggs: 0, total_mortality: 0, shifts: {} };
    }
    grouped[row.worker_name].shifts[row.shift] = row.eggs;
    grouped[row.worker_name].total_eggs += row.eggs;
    grouped[row.worker_name].total_mortality += row.mortality;
  }
  res.json(Object.values(grouped));
});

// --- Production Alerts (Admin) ---
app.get('/api/stats/alerts', authMiddleware('admin'), (req, res) => {
  const avg = db.prepare(`
    SELECT COALESCE(AVG(daily_total), 0) as avg_eggs FROM (
      SELECT SUM(egg_total) as daily_total
      FROM daily_logs
      WHERE log_date >= date('now', '-7 days') AND log_date < date('now')
      GROUP BY log_date
    )
  `).get();

  const today = new Date().toISOString().split('T')[0];
  const todayEggs = db.prepare('SELECT COALESCE(SUM(egg_total),0) as total FROM daily_logs WHERE log_date = ?').get(today);

  const alerts = [];
  if (avg.avg_eggs > 0 && todayEggs.total < avg.avg_eggs * 0.8) {
    const pctBelow = (((avg.avg_eggs - todayEggs.total) / avg.avg_eggs) * 100).toFixed(0);
    alerts.push({
      type: 'low_production',
      severity: 'warning',
      message: `Production is ${pctBelow}% below the 7-day average (${Math.round(avg.avg_eggs)} eggs/day)`
    });
  }

  const highMortality = db.prepare(`
    SELECT r.name, SUM(dl.dead_birds) as deaths
    FROM daily_logs dl JOIN rooms r ON r.id = dl.room_id
    WHERE dl.log_date = ? AND dl.dead_birds > 0
    GROUP BY dl.room_id ORDER BY deaths DESC
  `).all(today);

  for (const room of highMortality) {
    if (room.deaths >= 5) {
      alerts.push({
        type: 'high_mortality',
        severity: 'danger',
        message: `${room.name}: ${room.deaths} birds dead today — investigate immediately`
      });
    }
  }

  const sickRooms = db.prepare(`
    SELECT r.name, SUM(dl.sick_birds) as sick
    FROM daily_logs dl JOIN rooms r ON r.id = dl.room_id
    WHERE dl.log_date = ? AND dl.sick_birds > 0
    GROUP BY dl.room_id ORDER BY sick DESC
  `).all(today);

  for (const room of sickRooms) {
    if (room.sick >= 3) {
      alerts.push({
        type: 'sick_birds',
        severity: 'warning',
        message: `${room.name}: ${room.sick} sick birds reported — monitor closely`
      });
    }
  }

  res.json({ alerts, seven_day_avg: Math.round(avg.avg_eggs) });
});

// --- Flock Management (Admin) ---
app.get('/api/flocks', authMiddleware('admin'), (req, res) => {
  const flocks = db.prepare('SELECT * FROM flocks ORDER BY status ASC, hatch_date DESC').all();
  const logs = db.prepare('SELECT * FROM flock_logs ORDER BY log_date DESC').all();
  const result = flocks.map(f => {
    const fLogs = logs.filter(l => l.flock_id === f.id);
    const totalDead = fLogs.reduce((s, l) => s + l.mortality + l.culled, 0);
    const totalFeed = fLogs.reduce((s, l) => s + Number(l.feed_kg), 0);
    const currentCount = Math.max(0, f.initial_count - totalDead);
    const lossPct = f.initial_count > 0 ? ((totalDead / f.initial_count) * 100).toFixed(1) : '0.0';
    const ageDays = Math.max(0, Math.floor((Date.now() - new Date(f.hatch_date + 'T00:00:00Z').getTime()) / 86400000));
    return { ...f, totalDead, totalFeed, currentCount, lossPct, ageDays, logs: fLogs };
  });
  res.json(result);
});

app.post('/api/flocks', authMiddleware('admin'), (req, res) => {
  const { batch_name, breed, bird_type, house, hatch_date, initial_count } = req.body;
  if (!batch_name || !breed || !initial_count) {
    return res.status(400).json({ error: 'Batch name, breed and bird count are required' });
  }
  const result = db.prepare(
    'INSERT INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(batch_name, breed, bird_type || 'layer', house || '', hatch_date || new Date().toISOString().split('T')[0], parseInt(initial_count) || 0);
  res.json({ id: result.lastInsertRowid, batch_name });
});

app.put('/api/flocks/:id', authMiddleware('admin'), (req, res) => {
  const { status } = req.body;
  const today = new Date().toISOString().split('T')[0];
  if (status === 'active') {
    db.prepare('UPDATE flocks SET status = ?, harvest_date = NULL WHERE id = ?').run(status, req.params.id);
  } else {
    db.prepare('UPDATE flocks SET status = ?, harvest_date = ? WHERE id = ?').run(status, today, req.params.id);
  }
  res.json({ success: true });
});

app.delete('/api/flocks/:id', authMiddleware('admin'), (req, res) => {
  try {
    db.prepare('DELETE FROM flock_logs WHERE flock_id = ?').run(req.params.id);
    db.prepare('DELETE FROM flocks WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/flocks/:id/edit', authMiddleware('admin'), (req, res) => {
  const { batch_name, breed, bird_type, house, hatch_date, initial_count } = req.body;
  try {
    db.prepare(
      'UPDATE flocks SET batch_name=?, breed=?, bird_type=?, house=?, hatch_date=?, initial_count=? WHERE id=?'
    ).run(batch_name, breed, bird_type || 'layer', house || '', hatch_date, parseInt(initial_count) || 0, req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/flocks/:id/log', authMiddleware('admin'), (req, res) => {
  const { mortality, culled, feed_kg } = req.body;
  const today = new Date().toISOString().split('T')[0];
  try {
    db.prepare(
      'INSERT OR REPLACE INTO flock_logs (flock_id, log_date, mortality, culled, feed_kg, recorded_by) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(req.params.id, today, parseInt(mortality) || 0, parseInt(culled) || 0, parseFloat(feed_kg) || 0, req.user.id);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

if (existsSync(frontendDist)) {
  app.get('*', (req, res) => {
    res.sendFile(join(frontendDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Farm API running on port ${PORT}`);
});
