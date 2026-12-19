import bcrypt from 'bcryptjs';
import db from './database.js';

const adminPassword = bcrypt.hashSync('admin123', 10);
db.prepare(`INSERT OR IGNORE INTO admins (email, password, name) VALUES (?, ?, ?)`).run('admin@farm.com', adminPassword, 'Farm Admin');

db.prepare(`INSERT OR IGNORE INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)`).run('Room 1', 500, 480, 'Layer', '24 weeks');
db.prepare(`INSERT OR IGNORE INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)`).run('Room 2', 500, 450, 'Layer', '18 weeks');
db.prepare(`INSERT OR IGNORE INTO rooms (name, bird_capacity, current_bird_count, flock_type, flock_age) VALUES (?, ?, ?, ?, ?)`).run('Room 3', 300, 290, 'Broiler', '6 weeks');

db.prepare(`INSERT OR IGNORE INTO workers (name, username, pin) VALUES (?, ?, ?)`).run('Kwame', 'kwame', '1234');
db.prepare(`INSERT OR IGNORE INTO workers (name, username, pin) VALUES (?, ?, ?)`).run('Ama', 'ama', '5678');

const kwame = db.prepare('SELECT id FROM workers WHERE username = ?').get('kwame');
const ama = db.prepare('SELECT id FROM workers WHERE username = ?').get('ama');
const rooms = db.prepare('SELECT id FROM rooms').all();

if (kwame && rooms.length >= 2) {
  db.prepare('INSERT OR IGNORE INTO room_assignments (worker_id, room_id) VALUES (?, ?)').run(kwame.id, rooms[0].id);
  db.prepare('INSERT OR IGNORE INTO room_assignments (worker_id, room_id) VALUES (?, ?)').run(kwame.id, rooms[1].id);
}
if (ama && rooms.length >= 3) {
  db.prepare('INSERT OR IGNORE INTO room_assignments (worker_id, room_id) VALUES (?, ?)').run(ama.id, rooms[2].id);
}

db.prepare(`INSERT OR IGNORE INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)`).run('Batch 1', 'Isa Brown', 'layer', 'Room 1', '2026-06-15', 480);
db.prepare(`INSERT OR IGNORE INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)`).run('Batch 2', 'Isa Brown', 'layer', 'Room 2', '2026-08-01', 450);
db.prepare(`INSERT OR IGNORE INTO flocks (batch_name, breed, bird_type, house, hatch_date, initial_count) VALUES (?, ?, ?, ?, ?, ?)`).run('Batch 3', 'Cobb 500', 'broiler', 'Room 3', '2026-11-20', 290);

console.log('Seed data inserted successfully!');
console.log('Admin: admin@farm.com / admin123');
console.log('Workers: kwame/1234, ama/5678');
console.log('Flocks: 3 batches seeded');
