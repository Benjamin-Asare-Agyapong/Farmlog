import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { WorkerIcon, PlusIcon, EditIcon, RoomIcon } from '../../components/Icons';
import AvatarPicker from '../../components/AvatarPicker';
import { avatarUrl } from '../../utils/avatar';

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAssign, setShowAssign] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', pin: '' });
  const [selectedRooms, setSelectedRooms] = useState([]);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    const [w, r] = await Promise.all([api.get('/workers'), api.get('/rooms')]);
    setWorkers(w);
    setRooms(r.filter(rm => rm.active));
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', username: '', pin: '', avatar: '' });
    setShowModal(true);
  };

  const openEdit = (worker) => {
    setEditing(worker);
    setForm({ name: worker.name, username: worker.username, pin: '', avatar: worker.avatar || '' });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const body = { name: form.name, username: form.username, avatar: form.avatar, active: editing.active };
        if (form.pin) body.pin = form.pin;
        await api.put(`/workers/${editing.id}`, body);
      } else {
        await api.post('/workers', form);
      }
      setShowModal(false);
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleActive = async (worker) => {
    await api.put(`/workers/${worker.id}`, { name: worker.name, username: worker.username, active: worker.active ? 0 : 1 });
    loadAll();
  };

  const openAssignment = (worker) => {
    setShowAssign(worker);
    setSelectedRooms(worker.rooms.map(r => r.id));
  };

  const saveAssignment = async () => {
    await api.post('/assignments', { worker_id: showAssign.id, room_ids: selectedRooms });
    setShowAssign(null);
    loadAll();
  };

  const toggleRoom = (roomId) => {
    setSelectedRooms(prev => prev.includes(roomId) ? prev.filter(id => id !== roomId) : [...prev, roomId]);
  };

  return (
    <div style={{ animation: 'pageIn 0.25s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <p className="section-kicker">Team access</p>
          <h1 className="page-title">Workers</h1>
          <p className="text-sm text-muted" style={{ marginTop: 4 }}>Manage worker accounts and room assignments.</p>
        </div>
        <button className="btn-primary btn-small" onClick={openAdd} style={{ width: 'auto' }}>
          <PlusIcon /> Add Worker
        </button>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {workers.map(worker => (
          <div className="worker-row" key={worker.id} style={{ opacity: worker.active ? 1 : 0.55, flexDirection: 'column', alignItems: 'stretch' }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <img
                src={avatarUrl(worker.avatar, worker.name)}
                alt={worker.name}
                style={{
                  width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                  objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
                }}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    {worker.name}
                    {!worker.active && <span className="badge badge-gray" style={{ marginLeft: 8 }}>Inactive</span>}
                  </div>
                  <div className="text-xs text-muted" style={{ marginTop: 2 }}>@{worker.username}</div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  {worker.rooms.length > 0 ? worker.rooms.map(r => (
                    <span key={r.id} className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <RoomIcon style={{ fontSize: '0.65rem' }} /> {r.name}
                    </span>
                  )) : (
                    <span className="text-xs text-muted" style={{ fontStyle: 'italic' }}>No rooms assigned</span>
                  )}
                </div>

                <div className="flex-gap" style={{ marginTop: 12 }}>
                  <button className="btn-secondary btn-small" onClick={() => openEdit(worker)}>
                    <EditIcon style={{ fontSize: '0.75rem' }} /> Edit
                  </button>
                  <button
                    className="btn-small"
                    style={{ background: 'var(--info-light)', color: 'var(--info)' }}
                    onClick={() => openAssignment(worker)}
                  >
                    <RoomIcon style={{ fontSize: '0.75rem' }} /> Assign Rooms
                  </button>
                  <button
                    className="btn-small"
                    onClick={() => toggleActive(worker)}
                    style={{
                      background: worker.active ? 'var(--danger-light)' : 'var(--success-light)',
                      color: worker.active ? 'var(--danger)' : 'var(--success)',
                    }}
                  >
                    {worker.active ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {workers.length === 0 && (
        <div className="content-panel" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}><WorkerIcon /></div>
          <p>No workers yet. Add your first worker to begin.</p>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Edit Worker' : 'Add New Worker'}</h2>
            <form onSubmit={save}>
              <div className="form-group">
                <label>Avatar</label>
                <AvatarPicker value={form.avatar} name={form.name} onChange={avatar => setForm({ ...form, avatar })} />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g., Kwame Mensah" />
              </div>
              <div className="form-group">
                <label>Username</label>
                <input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value.toLowerCase().replace(/\s/g, '') })} placeholder="e.g., kwame" />
              </div>
              <div className="form-group">
                <label>{editing ? 'New PIN (leave blank to keep current)' : '4-Digit PIN'}</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  value={form.pin}
                  onChange={e => setForm({ ...form, pin: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  placeholder="4-digit PIN"
                  required={!editing}
                  style={{ fontSize: '1.3rem', letterSpacing: '0.4em', textAlign: 'center', fontFamily: 'var(--font-mono)' }}
                />
              </div>
              <div className="flex-gap" style={{ marginTop: 8 }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Worker</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssign && (
        <div className="modal-overlay" onClick={() => setShowAssign(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Assign Rooms</h2>
            <p className="text-sm text-secondary mb-2">
              Select rooms for <strong>{showAssign.name}</strong>:
            </p>
            <div className="tag-group" style={{ marginBottom: 24 }}>
              {rooms.map(room => (
                <span
                  key={room.id}
                  className={`tag ${selectedRooms.includes(room.id) ? 'active' : ''}`}
                  onClick={() => toggleRoom(room.id)}
                >
                  {room.name}
                </span>
              ))}
            </div>
            {rooms.length === 0 && <p className="text-sm text-muted mb-2" style={{ fontStyle: 'italic' }}>No active rooms. Add rooms first.</p>}
            <div className="flex-gap">
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowAssign(null)}>Cancel</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={saveAssignment}>Save Assignment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
