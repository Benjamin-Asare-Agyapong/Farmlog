import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { FlockIcon, PlusIcon, SkullIcon, FeedIcon, EditIcon, WarningIcon } from '../../components/Icons';
import toast from 'react-hot-toast';

export default function Flocks() {
  const [flocks, setFlocks] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(null);
  const [showDelete, setShowDelete] = useState(null);
  const [form, setForm] = useState({
    batch_name: '', breed: '', bird_type: 'layer', house: '',
    hatch_date: new Date().toISOString().split('T')[0], initial_count: ''
  });
  const [editForm, setEditForm] = useState({
    batch_name: '', breed: '', bird_type: 'layer', house: '', hatch_date: '', initial_count: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);
  const load = () => api.get('/flocks').then(setFlocks).catch(() => {});

  const addBatch = async (e) => {
    e.preventDefault();
    if (!form.batch_name || !form.breed || !form.initial_count) return;
    setSaving(true);
    try {
      await api.post('/flocks', form);
      toast.success('Batch added');
      setShowAdd(false);
      setForm({ ...form, batch_name: '', initial_count: '' });
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to add batch');
    }
    setSaving(false);
  };

  const setStatus = async (id, status) => {
    try {
      await api.put(`/flocks/${id}`, { status });
      toast.success(`Batch ${status === 'active' ? 'reopened' : 'marked ' + status}`);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const deleteFlock = async () => {
    if (!showDelete) return;
    setSaving(true);
    try {
      await api.del(`/flocks/${showDelete.id}`);
      toast.success(`"${showDelete.batch_name}" deleted`);
      setShowDelete(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
    setSaving(false);
  };

  const editFlock = async (e) => {
    e.preventDefault();
    if (!showEdit) return;
    setSaving(true);
    try {
      await api.put(`/flocks/${showEdit.id}/edit`, editForm);
      toast.success('Batch updated');
      setShowEdit(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to update');
    }
    setSaving(false);
  };

  const openEdit = (f) => {
    setEditForm({
      batch_name: f.batch_name, breed: f.breed, bird_type: f.bird_type,
      house: f.house, hatch_date: f.hatch_date, initial_count: f.initial_count
    });
    setShowEdit(f);
  };

  const activeBirds = flocks
    .filter(f => f.status === 'active')
    .reduce((s, f) => s + f.currentCount, 0);

  return (
    <div className="page page-admin">
      <div className="page-header">
        <div>
          <p className="section-kicker">Flock management</p>
          <h2 className="page-title">Flocks & Batches</h2>
          <p className="text-xs text-muted" style={{ marginTop: 2 }}>
            Live birds on the farm: <strong>{activeBirds.toLocaleString()}</strong>
          </p>
        </div>
        <button className="btn-primary btn-small" onClick={() => setShowAdd(true)} style={{ width: 'auto' }}>
          <PlusIcon /> Add Batch
        </button>
      </div>

      {/* Stats Row */}
      {flocks.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          <div className="stat-card" style={{ padding: '14px 12px' }}>
            <div className="stat-icon" style={{ background: '#E0F2F1', color: '#00695C', width: 32, height: 32, fontSize: '0.95rem', marginBottom: 6 }}>
              <FlockIcon />
            </div>
            <div className="value" style={{ fontSize: '1.4rem' }}>{activeBirds.toLocaleString()}</div>
            <div className="label">Live Birds</div>
          </div>
          <div className="stat-card" style={{ padding: '14px 12px' }}>
            <div className="stat-icon" style={{ background: '#FFEBEE', color: '#C62828', width: 32, height: 32, fontSize: '0.95rem', marginBottom: 6 }}>
              <SkullIcon />
            </div>
            <div className="value" style={{ fontSize: '1.4rem' }}>
              {flocks.reduce((s, f) => s + f.totalDead, 0).toLocaleString()}
            </div>
            <div className="label">Total Lost</div>
          </div>
          <div className="stat-card" style={{ padding: '14px 12px' }}>
            <div className="stat-icon" style={{ background: '#E8F5E9', color: '#2E7D32', width: 32, height: 32, fontSize: '0.95rem', marginBottom: 6 }}>
              <FeedIcon />
            </div>
            <div className="value" style={{ fontSize: '1.4rem' }}>
              {flocks.reduce((s, f) => s + f.totalFeed, 0).toFixed(0)}
            </div>
            <div className="label">Feed (kg)</div>
          </div>
        </div>
      )}

      {/* Flock Cards */}
      {flocks.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {flocks.map(f => (
            <div className="entry-card" key={f.id} style={{ opacity: f.status !== 'active' ? 0.7 : 1 }}>
              {/* Card Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: '1.05rem' }}>{f.batch_name}</span>
                    <span className={`badge flock-status-${f.status}`}>{f.status}</span>
                  </div>
                  <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                    {f.breed} · {f.bird_type} {f.house ? `· ${f.house}` : ''} · {f.ageDays} days old
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8,
                background: 'var(--muted)', borderRadius: 'var(--radius)', padding: 12, marginBottom: 14,
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{f.initial_count.toLocaleString()}</div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Start</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>{f.currentCount.toLocaleString()}</div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Now</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: parseFloat(f.lossPct) > 5 ? 'var(--danger)' : 'var(--text-muted)' }}>{f.lossPct}%</div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Loss</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{f.totalFeed.toFixed(0)}</div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Feed kg</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {f.status === 'active' && (
                  <button
                    className="btn-small"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)', padding: '8px 14px' }}
                    onClick={() => setStatus(f.id, 'harvested')}
                  >
                    Harvest
                  </button>
                )}
                {f.status !== 'active' && (
                  <button
                    className="btn-small btn-ghost"
                    style={{ padding: '8px 14px' }}
                    onClick={() => setStatus(f.id, 'active')}
                  >
                    Reopen
                  </button>
                )}
                <button
                  className="btn-small"
                  style={{ background: 'var(--info-light)', color: 'var(--info)', padding: '8px 14px' }}
                  onClick={() => openEdit(f)}
                >
                  Edit
                </button>
                <button
                  className="btn-small"
                  style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '8px 14px' }}
                  onClick={() => setShowDelete(f)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon"><FlockIcon /></div>
          <p>No batches yet.<br />Add your first batch to track birds, mortality, and feed.</p>
        </div>
      )}

      {/* Add Batch Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add a Batch</h2>
            <form onSubmit={addBatch}>
              <div className="form-group">
                <label>Batch Name</label>
                <input required value={form.batch_name} onChange={e => setForm({ ...form, batch_name: e.target.value })} placeholder="e.g., Batch 12" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Breed</label>
                  <input required value={form.breed} onChange={e => setForm({ ...form, breed: e.target.value })} placeholder="e.g., Isa Brown" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Bird Type</label>
                  <select value={form.bird_type} onChange={e => setForm({ ...form, bird_type: e.target.value })}>
                    <option value="layer">Layer</option>
                    <option value="broiler">Broiler</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>House / Pen</label>
                  <input value={form.house} onChange={e => setForm({ ...form, house: e.target.value })} placeholder="optional" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Hatch Date</label>
                  <input type="date" value={form.hatch_date} onChange={e => setForm({ ...form, hatch_date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Birds at Start</label>
                <input type="number" required inputMode="numeric" value={form.initial_count} onChange={e => setForm({ ...form, initial_count: e.target.value })} placeholder="Number of birds" />
              </div>
              <div className="flex-gap" style={{ marginTop: 8 }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Adding...' : 'Add Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Batch Modal */}
      {showEdit && (
        <div className="modal-overlay" onClick={() => setShowEdit(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Edit — {showEdit.batch_name}</h2>
            <form onSubmit={editFlock}>
              <div className="form-group">
                <label>Batch Name</label>
                <input required value={editForm.batch_name} onChange={e => setEditForm({ ...editForm, batch_name: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Breed</label>
                  <input required value={editForm.breed} onChange={e => setEditForm({ ...editForm, breed: e.target.value })} />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Bird Type</label>
                  <select value={editForm.bird_type} onChange={e => setEditForm({ ...editForm, bird_type: e.target.value })}>
                    <option value="layer">Layer</option>
                    <option value="broiler">Broiler</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>House / Pen</label>
                  <input value={editForm.house} onChange={e => setEditForm({ ...editForm, house: e.target.value })} />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Hatch Date</label>
                  <input type="date" value={editForm.hatch_date} onChange={e => setEditForm({ ...editForm, hatch_date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Birds at Start</label>
                <input type="number" required inputMode="numeric" value={editForm.initial_count} onChange={e => setEditForm({ ...editForm, initial_count: e.target.value })} />
              </div>
              <div className="flex-gap" style={{ marginTop: 8 }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowEdit(null)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDelete && (
        <div className="modal-overlay" onClick={() => setShowDelete(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ color: 'var(--danger)', fontSize: '2.5rem', marginBottom: 8 }}><WarningIcon /></div>
              <h2 style={{ color: 'var(--danger)' }}>Delete Batch?</h2>
            </div>
            <p className="text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>
              This will permanently delete <strong>"{showDelete.batch_name}"</strong> and all its logs. This cannot be undone.
            </p>
            <div className="flex-gap">
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowDelete(null)}>Cancel</button>
              <button className="btn-danger" style={{ flex: 1 }} onClick={deleteFlock} disabled={saving}>
                {saving ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
