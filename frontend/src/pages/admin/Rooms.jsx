import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { RoomIcon, PlusIcon, EditIcon, FlockIcon } from '../../components/Icons';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', bird_capacity: '', current_bird_count: '', flock_type: '', flock_age: '' });

  useEffect(() => { loadRooms(); }, []);
  const loadRooms = () => api.get('/rooms').then(setRooms).catch(() => {});

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', bird_capacity: '', current_bird_count: '', flock_type: '', flock_age: '' });
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm({ name: room.name, bird_capacity: room.bird_capacity || '', current_bird_count: room.current_bird_count || '', flock_type: room.flock_type || '', flock_age: room.flock_age || '' });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (editing) {
      await api.put(`/rooms/${editing.id}`, { ...form, active: editing.active });
    } else {
      await api.post('/rooms', form);
    }
    setShowModal(false);
    loadRooms();
  };

  const toggleActive = async (room) => {
    await api.put(`/rooms/${room.id}`, { ...room, active: room.active ? 0 : 1 });
    loadRooms();
  };

  return (
    <div style={{ animation: 'pageIn 0.25s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <p className="section-kicker">Infrastructure</p>
          <h1 className="page-title">Rooms & Pens</h1>
          <p className="text-sm text-muted" style={{ marginTop: 4 }}>{rooms.filter(r => r.active).length} active rooms</p>
        </div>
        <button className="btn-primary btn-small" onClick={openAdd} style={{ width: 'auto' }}>
          <PlusIcon /> Add Room
        </button>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {rooms.map(room => {
          const pct = room.bird_capacity ? Math.round((room.current_bird_count / room.bird_capacity) * 100) : 0;
          return (
            <div className="worker-row" key={room.id} style={{ opacity: room.active ? 1 : 0.55, flexDirection: 'column', alignItems: 'stretch' }}>
              <div className="flex-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="icon-box home" style={{ width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                    <RoomIcon />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {room.name}
                      {!room.active && <span className="badge badge-gray" style={{ marginLeft: 8 }}>Inactive</span>}
                    </div>
                    {room.flock_type && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 1 }}>
                        {room.flock_type}{room.flock_age ? ` · ${room.flock_age}` : ''}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-gap">
                  <button className="btn-secondary btn-small" onClick={() => openEdit(room)}>
                    <EditIcon style={{ fontSize: '0.8rem' }} /> Edit
                  </button>
                  <button
                    className="btn-small"
                    onClick={() => toggleActive(room)}
                    style={{
                      background: room.active ? 'var(--danger-light)' : 'var(--success-light)',
                      color: room.active ? 'var(--danger)' : 'var(--success)',
                    }}
                  >
                    {room.active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>

              {room.bird_capacity > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <span className="text-xs text-muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <FlockIcon style={{ fontSize: '0.9rem' }} /> {room.current_bird_count.toLocaleString()} / {room.bird_capacity.toLocaleString()} birds
                    </span>
                    <span className="text-xs font-bold" style={{ color: pct > 90 ? 'var(--warning)' : 'var(--primary)' }}>
                      {pct}%
                    </span>
                  </div>
                  <div style={{ height: 6, background: 'var(--muted)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 3, transition: 'width 0.5s',
                      width: `${Math.min(pct, 100)}%`,
                      background: pct > 90 ? 'var(--warning)' : 'var(--primary)',
                    }} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {rooms.length === 0 && (
        <div className="content-panel" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}><RoomIcon /></div>
          <p>No rooms yet. Add your first room to get started.</p>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Edit Room' : 'Add New Room'}</h2>
            <form onSubmit={save}>
              <div className="form-group">
                <label>Room Name</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g., Room 1, Layer House A" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Bird Capacity</label>
                  <input type="number" value={form.bird_capacity} onChange={e => setForm({ ...form, bird_capacity: e.target.value })} placeholder="500" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Current Birds</label>
                  <input type="number" value={form.current_bird_count} onChange={e => setForm({ ...form, current_bird_count: e.target.value })} placeholder="480" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Flock Type</label>
                  <select value={form.flock_type} onChange={e => setForm({ ...form, flock_type: e.target.value })}>
                    <option value="">Select type...</option>
                    <option>Layer</option>
                    <option>Broiler</option>
                    <option>Breeder</option>
                    <option>Pullet</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Flock Age</label>
                  <input value={form.flock_age} onChange={e => setForm({ ...form, flock_age: e.target.value })} placeholder="e.g., 24 weeks" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Room</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
