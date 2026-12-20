import { isFeedShift } from '../../utils/feed';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import { getPendingLogs } from '../../utils/offlineStore';
import Stepper from '../../components/Stepper';
import {
  ClockIcon, EggIcon, SkullIcon, FeedIcon, WaterIcon, SyncIcon, LogIcon, CheckIcon,
  BrokenEggIcon, HospitalIcon, MedicineIcon, ThermometerIcon, NoteIcon, WarningIcon, EditIcon
} from '../../components/Icons';

const COLLECTION_TIMES = ['8:30 AM', '10:30 AM', '1:00 PM', '3:30 PM'];
const BROKEN_REASONS = ['Handling', 'Thin Shell', 'Pecked by birds', 'Floor egg'];
const MORTALITY_CAUSES = ['Unknown', 'Heat stress', 'Injury/Prolapse', 'Disease symptoms'];
const FEED_TYPES = ['Starter', 'Grower', 'Layer Mash', 'Finisher'];
const SICK_SYMPTOMS = ['Lethargic', 'Coughing', 'Diarrhea', 'Swollen', 'Other'];

export default function WorkerHistory() {
  const { user, online } = useAuth();
  const [logs, setLogs] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editLog, setEditLog] = useState(null);
  const [deleteLog, setDeleteLog] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState(null);

  useEffect(() => { loadLogs(); }, []);

  const loadLogs = async () => {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];
    try {
      if (online) {
        const data = await api.get(`/logs?date=${today}`);
        setLogs(data);
      }
    } catch {}
    try {
      const pending = await getPendingLogs();
      setPendingCount(pending.length);
    } catch {}
    setLoading(false);
  };

  const openEdit = (log) => {
    setEditForm({
      shift: log.shift,
      egg_trays: log.egg_trays || 0,
      egg_loose: log.egg_loose || 0,
      eggs_good: log.eggs_good || 0,
      eggs_dirty: log.eggs_dirty || 0,
      broken_eggs: log.broken_eggs || 0,
      broken_reasons: (() => { try { return JSON.parse(log.broken_reasons || '[]'); } catch { return []; } })(),
      dead_birds: log.dead_birds || 0,
      mortality_causes: (() => { try { return JSON.parse(log.mortality_causes || '[]'); } catch { return []; } })(),
      feed_bags: log.feed_bags || 0,
      feed_kg: log.feed_kg || 0,
      feed_type: log.feed_type || '',
      water_checked: !!log.water_checked,
      water_liters: log.water_liters || 0,
      water_type: log.water_type || 'clean',
      sick_birds: log.sick_birds || 0,
      sick_symptoms: log.sick_symptoms || '',
      medication_given: !!log.medication_given,
      medication_name: log.medication_name || '',
      medication_dosage: log.medication_dosage || '',
      litter_condition: log.litter_condition || '',
      ventilation: log.ventilation || '',
      notes: log.notes || '',
    });
    setEditLog(log);
  };

  const saveEdit = async () => {
    if (!editLog || !editForm) return;
    setSaving(true);
    try {
      await api.put(`/logs/${editLog.id}`, {
        ...editForm,
        broken_reasons: JSON.stringify(editForm.broken_reasons),
        mortality_causes: JSON.stringify(editForm.mortality_causes),
        water_checked: editForm.water_checked ? 1 : 0,
        medication_given: editForm.medication_given ? 1 : 0,
      });
      setEditLog(null);
      setEditForm(null);
      loadLogs();
    } catch {}
    setSaving(false);
  };

  const confirmDelete = async () => {
    if (!deleteLog) return;
    setSaving(true);
    try {
      await api.del(`/logs/${deleteLog.id}`);
      setDeleteLog(null);
      loadLogs();
    } catch {}
    setSaving(false);
  };

  const ef = (key, val) => setEditForm(prev => ({ ...prev, [key]: val }));
  const toggleEditTag = (key, tag) => {
    const arr = editForm[key];
    ef(key, arr.includes(tag) ? arr.filter(t => t !== tag) : [...arr, tag]);
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const loggedShifts = logs.map(l => l.shift);

  if (loading) {
    return (
      <div className="page">
        <div style={{ marginBottom: 20 }}>
          <div className="skeleton" style={{ width: 80, height: 14, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 180, height: 24, marginBottom: 6 }} />
          <div className="skeleton" style={{ width: 220, height: 14 }} />
        </div>
        {[1, 2].map(i => (
          <div key={i} className="skeleton" style={{ height: 160, marginBottom: 14, borderRadius: 'var(--radius-lg)' }} />
        ))}
      </div>
    );
  }

  return (
    <div className="page">
      <div style={{ marginBottom: 20 }}>
        <p className="section-kicker">History</p>
        <h2 className="page-title" style={{ fontSize: '1.4rem' }}>Today's Collections</h2>
        <p className="text-xs text-muted" style={{ marginTop: 4 }}>{today}</p>
      </div>

      {/* Collection Timeline */}
      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
        padding: '16px 20px', marginBottom: 20, boxShadow: 'var(--shadow-xs)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Collection Progress
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
            {loggedShifts.length} / {COLLECTION_TIMES.length}
          </span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: 'var(--muted)', marginBottom: 14, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 3,
            width: `${(loggedShifts.length / COLLECTION_TIMES.length) * 100}%`,
            background: 'linear-gradient(90deg, var(--primary), var(--primary-light))',
            transition: 'width 0.5s ease',
          }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {COLLECTION_TIMES.map(time => {
            const done = loggedShifts.includes(time);
            return (
              <div key={time} style={{
                flex: 1, textAlign: 'center', padding: '8px 4px',
                borderRadius: 'var(--radius-sm)',
                background: done ? 'var(--success-light)' : 'var(--muted)',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', margin: '0 auto 4px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: done ? 'var(--primary)' : 'var(--border)',
                }}>
                  {done ? (
                    <CheckIcon style={{ fontSize: '0.65rem', color: 'white' }} />
                  ) : (
                    <ClockIcon style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }} />
                  )}
                </div>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: done ? 'var(--primary)' : 'var(--text-muted)' }}>
                  {time}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {pendingCount > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 16 }}>
          <SyncIcon style={{ fontSize: '1rem' }} />
          {pendingCount} log{pendingCount > 1 ? 's' : ''} pending sync — will upload when online.
        </div>
      )}

      {logs.length === 0 && pendingCount === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><LogIcon /></div>
          <h3 style={{ marginBottom: 6, color: 'var(--text-secondary)' }}>No Collections Yet</h3>
          <p>Start your first collection from the "New Log" tab.</p>
        </div>
      ) : (
        logs.map(log => (
          <div className="entry-card" key={log.id} style={{ marginBottom: 14 }}>
            {/* Log header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '10px',
                  background: 'var(--primary-50)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <EggIcon style={{ fontSize: '1.1rem', color: 'var(--primary)' }} />
                </div>
                <div>
                  <span style={{ fontWeight: 700, fontSize: '1rem', display: 'block' }}>{log.room_name}</span>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    fontSize: '0.72rem', fontWeight: 700, color: 'var(--info)',
                    background: 'var(--info-light)', padding: '2px 8px',
                    borderRadius: 'var(--radius-full)', marginTop: 2,
                  }}>
                    <ClockIcon style={{ fontSize: '0.6rem' }} />
                    {log.shift}
                  </span>
                </div>
              </div>
              <span className="text-xs text-muted font-mono">
                {new Date(log.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* Stats grid */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8,
              background: 'var(--muted)', borderRadius: 'var(--radius)', padding: 14, marginBottom: 12,
            }}>
              <QuickStat icon={<EggIcon />} label="Eggs" value={log.egg_total} color="#D97706" />
              <QuickStat icon={<EggIcon />} label="Broken" value={log.broken_eggs} color={log.broken_eggs > 0 ? '#EA580C' : 'var(--text-muted)'} />
              <QuickStat icon={<SkullIcon />} label="Dead" value={log.dead_birds} color={log.dead_birds > 0 ? '#DC2626' : 'var(--text-muted)'} />
              <QuickStat icon={<FeedIcon />} label="Feed" value={!isFeedShift(log.shift) ? '—' : log.feed_bags > 0 ? `${log.feed_bags}b` : `${log.feed_kg}kg`} color="#059669" />
            </div>

            {/* Detail rows */}
            <div style={{ fontSize: '0.85rem' }}>
              <div className="summary-row">
                <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WaterIcon style={{ fontSize: '0.85rem', color: 'var(--info)' }} /> Water
                </span>
                <span className="value" style={{ color: log.water_checked ? 'var(--primary)' : 'var(--text-muted)' }}>
                  {log.water_checked ? (log.water_type === 'medicine' ? 'Medicine' : 'Clean') : 'Not checked'}
                  {log.water_checked && log.water_liters > 0 ? ` — ${log.water_liters}L` : ''}
                </span>
              </div>
              {log.sick_birds > 0 && (
                <div className="summary-row">
                  <span className="label">Sick Birds</span>
                  <span className="value" style={{ color: 'var(--warning)' }}>{log.sick_birds}</span>
                </div>
              )}
              {log.medication_given ? (
                <div className="summary-row">
                  <span className="label">Medication</span>
                  <span className="value">{log.medication_name}</span>
                </div>
              ) : null}
              {log.notes && (
                <div className="summary-row">
                  <span className="label">Notes</span>
                  <span className="value" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.notes}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {log.worker_id === user.id && (
              <div style={{ display: 'flex', gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--divider)' }}>
                <button
                  className="btn-small"
                  style={{ flex: 1, background: 'var(--info-light)', color: 'var(--info)', padding: '10px 14px' }}
                  onClick={() => openEdit(log)}
                >
                  <EditIcon style={{ fontSize: '0.8rem' }} /> Edit
                </button>
                <button
                  className="btn-small"
                  style={{ flex: 1, background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px' }}
                  onClick={() => setDeleteLog(log)}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))
      )}

      {/* Delete Confirmation */}
      {deleteLog && (
        <div className="modal-overlay" onClick={() => setDeleteLog(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ color: 'var(--danger)', fontSize: '2.5rem', marginBottom: 8 }}><WarningIcon /></div>
              <h2 style={{ color: 'var(--danger)' }}>Delete This Log?</h2>
            </div>
            <p className="text-sm" style={{ textAlign: 'center', marginBottom: 8 }}>
              <strong>{deleteLog.room_name}</strong> · {deleteLog.shift}
            </p>
            <p className="text-sm text-muted" style={{ textAlign: 'center', marginBottom: 20 }}>
              This will permanently remove this collection record. Any mortality recorded will be restored to the room's bird count.
            </p>
            <div className="flex-gap">
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setDeleteLog(null)}>Cancel</button>
              <button className="btn-danger" style={{ flex: 1 }} onClick={confirmDelete} disabled={saving}>
                {saving ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editLog && editForm && (
        <div className="modal-overlay" onClick={() => { setEditLog(null); setEditForm(null); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ marginBottom: 4 }}>Edit Log</h2>
              <div style={{ display: 'flex', gap: 6 }}>
                <span className="badge badge-green">{editLog.room_name}</span>
                <span className="badge badge-blue">{editForm.shift}</span>
              </div>
            </div>

            {/* Eggs */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="icon-box egg" style={{ width: 28, height: 28, fontSize: '0.85rem' }}><EggIcon /></div>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Eggs</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Trays (×30)</label>
                  <Stepper value={editForm.egg_trays} onChange={v => ef('egg_trays', v)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Loose</label>
                  <Stepper value={editForm.egg_loose} onChange={v => ef('egg_loose', v)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Good</label>
                  <Stepper value={editForm.eggs_good} onChange={v => ef('eggs_good', v)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Dirty</label>
                  <Stepper value={editForm.eggs_dirty} onChange={v => ef('eggs_dirty', v)} />
                </div>
              </div>
            </div>

            {/* Broken */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="icon-box broken" style={{ width: 28, height: 28, fontSize: '0.85rem' }}><BrokenEggIcon /></div>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Broken Eggs</span>
              </div>
              <Stepper value={editForm.broken_eggs} onChange={v => ef('broken_eggs', v)} />
              {editForm.broken_eggs > 0 && (
                <div className="tag-group" style={{ marginTop: 8 }}>
                  {BROKEN_REASONS.map(r => (
                    <span key={r} className={`tag ${editForm.broken_reasons.includes(r) ? 'active' : ''}`} onClick={() => toggleEditTag('broken_reasons', r)}>{r}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Mortality */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="icon-box mortality" style={{ width: 28, height: 28, fontSize: '0.85rem' }}><SkullIcon /></div>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Dead Birds</span>
              </div>
              <Stepper value={editForm.dead_birds} onChange={v => ef('dead_birds', v)} />
              {editForm.dead_birds > 0 && (
                <div className="tag-group" style={{ marginTop: 8 }}>
                  {MORTALITY_CAUSES.map(c => (
                    <span key={c} className={`tag ${editForm.mortality_causes.includes(c) ? 'active' : ''}`} onClick={() => toggleEditTag('mortality_causes', c)}>{c}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Feed */}
            {isFeedShift(editForm.shift) && <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="icon-box feed" style={{ width: 28, height: 28, fontSize: '0.85rem' }}><FeedIcon /></div>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Feed</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Bags</label>
                  <Stepper value={editForm.feed_bags} onChange={v => ef('feed_bags', v)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Kg</label>
                  <Stepper value={editForm.feed_kg} onChange={v => ef('feed_kg', v)} />
                </div>
              </div>
              <div className="tag-group">
                {FEED_TYPES.map(t => (
                  <span key={t} className={`tag ${editForm.feed_type === t ? 'active' : ''}`} onClick={() => ef('feed_type', editForm.feed_type === t ? '' : t)}>{t}</span>
                ))}
              </div>
            </div>}

            {/* Water */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="icon-box water" style={{ width: 28, height: 28, fontSize: '0.85rem' }}><WaterIcon /></div>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Water</span>
              </div>
              <div className="switch-row">
                <span style={{ fontSize: '0.85rem' }}>Drinkers cleaned & refilled?</span>
                <label className="switch">
                  <input type="checkbox" checked={editForm.water_checked} onChange={e => ef('water_checked', e.target.checked)} />
                  <span className="slider"></span>
                </label>
              </div>
              {editForm.water_checked && (
                <>
                  <div className="toggle-group" style={{ marginTop: 8, marginBottom: 8 }}>
                    {['clean', 'medicine'].map(t => (
                      <button key={t} className={`toggle-btn ${editForm.water_type === t ? 'active' : ''}`} onClick={() => ef('water_type', t)}>
                        {t === 'clean' ? 'Clean' : 'Medicine'}
                      </button>
                    ))}
                  </div>
                  <Stepper value={editForm.water_liters} onChange={v => ef('water_liters', v)} step={5} />
                </>
              )}
            </div>

            {/* Sick Birds */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="icon-box hospital" style={{ width: 28, height: 28, fontSize: '0.85rem' }}><HospitalIcon /></div>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Sick Birds</span>
              </div>
              <Stepper value={editForm.sick_birds} onChange={v => ef('sick_birds', v)} />
              {editForm.sick_birds > 0 && (
                <div className="tag-group" style={{ marginTop: 8 }}>
                  {SICK_SYMPTOMS.map(s => (
                    <span key={s} className={`tag ${editForm.sick_symptoms === s ? 'active' : ''}`} onClick={() => ef('sick_symptoms', editForm.sick_symptoms === s ? '' : s)}>{s}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Medication */}
            <div style={{ marginBottom: 16 }}>
              <div className="switch-row">
                <span style={{ fontSize: '0.85rem' }}>Medication given?</span>
                <label className="switch">
                  <input type="checkbox" checked={editForm.medication_given} onChange={e => ef('medication_given', e.target.checked)} />
                  <span className="slider"></span>
                </label>
              </div>
              {editForm.medication_given && (
                <>
                  <input style={{ marginTop: 8, marginBottom: 8 }} value={editForm.medication_name} onChange={e => ef('medication_name', e.target.value)} placeholder="Product name" />
                  <input value={editForm.medication_dosage} onChange={e => ef('medication_dosage', e.target.value)} placeholder="Dosage" />
                </>
              )}
            </div>

            {/* Environment */}
            <div style={{ marginBottom: 16 }}>
              <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6 }}>Litter</label>
              <div className="toggle-group" style={{ marginBottom: 10 }}>
                {['Dry', 'Damp', 'Wet'].map(c => (
                  <button key={c} className={`toggle-btn ${editForm.litter_condition === c ? 'active' : ''}`} onClick={() => ef('litter_condition', editForm.litter_condition === c ? '' : c)}>{c}</button>
                ))}
              </div>
              <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6 }}>Ventilation</label>
              <div className="toggle-group">
                {['Good', 'Too Hot', 'Too Cold'].map(v => (
                  <button key={v} className={`toggle-btn ${editForm.ventilation === v ? 'active' : ''}`} onClick={() => ef('ventilation', editForm.ventilation === v ? '' : v)}>{v}</button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div style={{ marginBottom: 16 }}>
              <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6 }}>Notes</label>
              <textarea rows={2} value={editForm.notes} onChange={e => ef('notes', e.target.value)} placeholder="Any notes..." />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => { setEditLog(null); setEditForm(null); }}>Cancel</button>
              <button className="btn-primary" style={{ flex: 2 }} onClick={saveEdit} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function QuickStat({ icon, label, value, color }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ color, fontSize: '0.9rem', marginBottom: 2 }}>{icon}</div>
      <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{value}</div>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</div>
    </div>
  );
}
