import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import { savePendingLog } from '../../utils/offlineStore';
import Stepper from '../../components/Stepper';
import {
  EggIcon, BrokenEggIcon, SkullIcon, FeedIcon, WaterIcon,
  HospitalIcon, MedicineIcon, ThermometerIcon, NoteIcon,
  RoomIcon, ClockIcon, CheckIcon, WarningIcon
} from '../../components/Icons';

import { isFeedShift } from '../../utils/feed';

const COLLECTION_TIMES = [
  { id: '8:30 AM',  label: '8:30 AM',  hour: 8,  min: 30 },
  { id: '10:30 AM', label: '10:30 AM', hour: 10, min: 30 },
  { id: '1:00 PM',  label: '1:00 PM',  hour: 13, min: 0  },
  { id: '3:30 PM',  label: '3:30 PM',  hour: 15, min: 30 },
];

const BROKEN_REASONS = ['Handling', 'Thin Shell', 'Pecked by birds', 'Floor egg'];
const MORTALITY_CAUSES = ['Unknown', 'Heat stress', 'Injury/Prolapse', 'Disease symptoms'];
const FEED_TYPES = ['Starter', 'Grower', 'Layer Mash', 'Finisher'];
const SICK_SYMPTOMS = ['Lethargic', 'Coughing', 'Diarrhea', 'Swollen', 'Other'];

const initialForm = () => ({
  room_id: '',
  shift: '',
  egg_trays: 0, egg_loose: 0, eggs_good: 0, eggs_dirty: 0,
  broken_eggs: 0, broken_reasons: [],
  dead_birds: 0, mortality_causes: [],
  feed_bags: 0, feed_kg: 0, feed_type: '',
  water_checked: false, water_liters: 0, water_type: 'clean',
  sick_birds: 0, sick_symptoms: '',
  medication_given: false, medication_name: '', medication_dosage: '',
  litter_condition: '', ventilation: '',
  notes: '',
});

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getTimeStatus(ct) {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const slotMins = ct.hour * 60 + ct.min;
  if (mins >= slotMins + 30) return 'past';
  if (mins >= slotMins - 15) return 'now';
  return 'upcoming';
}

function getNextCollection() {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const ct of COLLECTION_TIMES) {
    const slotMins = ct.hour * 60 + ct.min;
    if (mins < slotMins + 30) return ct.id;
  }
  return null;
}

export default function WorkerLog() {
  const { user, online } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState('setup');
  const [submitting, setSubmitting] = useState(false);
  const [confirmHigh, setConfirmHigh] = useState(null);

  const rooms = user.rooms || [];
  const f = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  const eggTotal = (form.egg_trays || 0) * 30 + (form.egg_loose || 0);

  const toggleTag = (key, tag) => {
    const arr = form[key];
    f(key, arr.includes(tag) ? arr.filter(t => t !== tag) : [...arr, tag]);
  };

  const goToLog = () => {
    if (!form.room_id || !form.shift) return;
    setStep('log');
  };

  const goToReview = () => {
    if (form.dead_birds > 10 && !confirmHigh) {
      setConfirmHigh('mortality');
      return;
    }
    setStep('review');
  };

  const submit = async () => {
    setSubmitting(true);
    const payload = {
      ...form,
      log_date: new Date().toISOString().split('T')[0],
      broken_reasons: JSON.stringify(form.broken_reasons),
      mortality_causes: JSON.stringify(form.mortality_causes),
      water_checked: form.water_checked ? 1 : 0,
      water_type: form.water_type || 'clean',
      medication_given: form.medication_given ? 1 : 0,
    };
    try {
      if (online) {
        await api.post('/logs', payload);
      } else {
        await savePendingLog(payload);
      }
    } catch {
      await savePendingLog(payload);
    }
    setSubmitting(false);
    setStep('done');
  };

  const resetForm = () => {
    setForm(initialForm());
    setStep('setup');
    setConfirmHigh(null);
  };

  const selectedRoom = rooms.find(r => r.id === parseInt(form.room_id));
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const firstName = user.name?.split(' ')[0] || 'Worker';
  const nextCollection = getNextCollection();

  // ── Done Screen ──
  if (step === 'done') {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 380, width: '100%', animation: 'slideUp 0.4s ease-out' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', boxShadow: '0 8px 32px rgba(22,163,74,0.3)',
          }}>
            <CheckIcon style={{ fontSize: '2.2rem', color: 'white' }} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 }}>Collection Logged</h2>
          <p className="text-sm text-secondary" style={{ marginBottom: 8 }}>
            {selectedRoom?.name} · {form.shift}
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 'var(--radius-full)',
            background: online ? 'var(--success-light)' : 'var(--warning-light)',
            color: online ? 'var(--success)' : 'var(--warning)',
            fontSize: '0.78rem', fontWeight: 700, marginBottom: 28,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
            {online ? 'Synced to server' : 'Saved offline — will sync later'}
          </div>

          <div style={{
            background: 'var(--muted)', borderRadius: 'var(--radius)', padding: '16px 20px',
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 28,
            textAlign: 'center',
          }}>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{eggTotal}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Eggs</div>
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: form.dead_birds > 0 ? 'var(--danger)' : 'var(--text)', fontFamily: 'var(--font-mono)' }}>{form.dead_birds}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Mortality</div>
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{isFeedShift(form.shift) ? (form.feed_bags || form.feed_kg) : '—'}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{form.feed_bags ? 'Feed Bags' : 'Feed Kg'}</div>
            </div>
          </div>

          <button className="btn-primary" onClick={resetForm} style={{ marginBottom: 12 }}>
            Log Next Collection
          </button>
        </div>
      </div>
    );
  }

  // ── Setup Screen ──
  if (step === 'setup') {
    return (
      <div className="page">
        <div style={{ marginBottom: 24 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            marginBottom: 4,
          }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)',
              background: 'var(--primary-50)', padding: '4px 10px', borderRadius: 'var(--radius-full)',
            }}>
              <ClockIcon style={{ fontSize: '0.7rem' }} />
              {today}
            </span>
            {!online && (
              <span style={{
                fontSize: '0.72rem', fontWeight: 700, color: 'var(--warning)',
                background: 'var(--warning-light)', padding: '4px 10px', borderRadius: 'var(--radius-full)',
              }}>
                Offline
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 8, letterSpacing: '-0.03em' }}>
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-sm text-muted" style={{ marginTop: 4 }}>
            Select room and collection time to start logging.
          </p>
        </div>

        {/* Collection Progress */}
        <div style={{
          background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          padding: '16px 20px', marginBottom: 20, boxShadow: 'var(--shadow-xs)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Today's Collections
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {COLLECTION_TIMES.map((ct) => {
              const status = getTimeStatus(ct);
              return (
                <div key={ct.id} style={{
                  flex: 1, textAlign: 'center', padding: '8px 4px',
                  borderRadius: 'var(--radius-sm)',
                  background: status === 'now' ? 'var(--primary-50)' : status === 'past' ? 'var(--muted)' : 'transparent',
                  border: status === 'now' ? '1.5px solid var(--primary-200)' : '1.5px solid transparent',
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', margin: '0 auto 4px',
                    background: status === 'past' ? 'var(--primary)' : status === 'now' ? 'var(--accent)' : 'var(--border)',
                  }} />
                  <div style={{
                    fontSize: '0.72rem', fontWeight: 700,
                    color: status === 'now' ? 'var(--primary)' : status === 'past' ? 'var(--text-muted)' : 'var(--text-secondary)',
                  }}>
                    {ct.label}
                  </div>
                  <div style={{
                    fontSize: '0.6rem', fontWeight: 600, marginTop: 1,
                    color: status === 'now' ? 'var(--accent)' : 'var(--text-muted)',
                  }}>
                    {status === 'now' ? 'Current' : status === 'past' ? 'Done' : 'Upcoming'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Room Selection */}
        <div className="entry-card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <div className="icon-box home"><RoomIcon /></div>
            <div>
              <span style={{ display: 'block' }}>Select Room</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                {rooms.length} room{rooms.length !== 1 ? 's' : ''} assigned to you
              </span>
            </div>
          </div>
          {rooms.length === 0 ? (
            <div style={{ padding: '20px 0', textAlign: 'center' }}>
              <p className="text-sm text-muted">No rooms assigned. Contact your admin.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: rooms.length > 2 ? 'repeat(2, 1fr)' : `repeat(${rooms.length}, 1fr)`, gap: 10 }}>
              {rooms.map(room => {
                const isActive = form.room_id == room.id;
                return (
                  <button
                    key={room.id}
                    onClick={() => f('room_id', room.id)}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                      padding: '16px 12px', borderRadius: 'var(--radius)',
                      border: isActive ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                      background: isActive ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))' : 'var(--card)',
                      color: isActive ? 'white' : 'var(--text)',
                      boxShadow: isActive ? 'var(--shadow-colored)' : 'var(--shadow-xs)',
                      transition: 'all var(--spring)',
                      cursor: 'pointer', fontFamily: 'var(--font)',
                      transform: isActive ? 'scale(1.02)' : 'scale(1)',
                    }}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: '10px',
                      background: isActive ? 'rgba(255,255,255,0.2)' : 'var(--primary-50)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <RoomIcon style={{ fontSize: '1.1rem', color: isActive ? 'white' : 'var(--primary)' }} />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{room.name}</span>
                    {room.flock_type && (
                      <span style={{
                        fontSize: '0.68rem', fontWeight: 600,
                        opacity: isActive ? 0.85 : 0.6,
                        textTransform: 'uppercase', letterSpacing: '0.03em',
                      }}>
                        {room.flock_type}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Collection Time Selection */}
        <div className="entry-card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div className="icon-box clock"><ClockIcon /></div>
            <div>
              <span style={{ display: 'block' }}>Collection Time</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                Which collection are you recording?
              </span>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {COLLECTION_TIMES.map(ct => {
              const isActive = form.shift === ct.id;
              const isNext = ct.id === nextCollection;
              return (
                <button
                  key={ct.id}
                  onClick={() => setForm(prev => ({ ...prev, shift: ct.id, ...(isFeedShift(ct.id) ? {} : { feed_bags: 0, feed_kg: 0, feed_type: '' }) }))}
                  style={{
                    padding: '14px 12px', borderRadius: 'var(--radius)',
                    border: isActive ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                    background: isActive ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))' : 'var(--card)',
                    color: isActive ? 'white' : 'var(--text)',
                    boxShadow: isActive ? 'var(--shadow-colored)' : 'var(--shadow-xs)',
                    transition: 'all var(--spring)',
                    cursor: 'pointer', fontFamily: 'var(--font)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                    position: 'relative',
                    transform: isActive ? 'scale(1.02)' : 'scale(1)',
                  }}
                >
                  {isNext && !isActive && (
                    <span style={{
                      position: 'absolute', top: -8, right: -4,
                      fontSize: '0.58rem', fontWeight: 800,
                      background: 'var(--accent)', color: 'white',
                      padding: '2px 8px', borderRadius: 'var(--radius-full)',
                      textTransform: 'uppercase', letterSpacing: '0.04em',
                    }}>
                      Next
                    </span>
                  )}
                  <span style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{ct.label}</span>
                  <span style={{
                    fontSize: '0.65rem', fontWeight: 600,
                    color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.04em',
                  }}>
                    Collection {COLLECTION_TIMES.indexOf(ct) + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button className="btn-primary" disabled={!form.room_id || !form.shift} onClick={goToLog}>
          Start Logging
        </button>
      </div>
    );
  }

  // ── Review Screen ──
  if (step === 'review') {
    return (
      <div className="page">
        <div style={{ marginBottom: 20 }}>
          <button
            onClick={() => setStep('log')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: 'none', padding: '4px 0', color: 'var(--primary)',
              fontSize: '0.82rem', fontWeight: 600, marginBottom: 8,
            }}
          >
            ← Back to editing
          </button>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Review & Submit</h2>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-green">{selectedRoom?.name}</span>
            <span className="badge badge-blue">{form.shift}</span>
            <span className="badge badge-gray">{new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* Egg Summary Card */}
        <div style={{
          background: 'linear-gradient(135deg, #FEF3C7, #FFFBEB)', border: '1px solid #FDE68A',
          borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div className="icon-box egg"><EggIcon /></div>
            <span style={{ fontWeight: 700, color: '#92400E' }}>Egg Collection</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#92400E', fontFamily: 'var(--font-mono)' }}>{eggTotal}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#B45309', textTransform: 'uppercase' }}>Total</div>
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#059669', fontFamily: 'var(--font-mono)' }}>{form.eggs_good}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#B45309', textTransform: 'uppercase' }}>Good</div>
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: form.broken_eggs > 0 ? '#DC2626' : '#92400E', fontFamily: 'var(--font-mono)' }}>{form.broken_eggs}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#B45309', textTransform: 'uppercase' }}>Broken</div>
            </div>
          </div>
          {form.egg_trays > 0 && (
            <div style={{ marginTop: 10, fontSize: '0.78rem', color: '#92400E', textAlign: 'center', fontWeight: 500 }}>
              {form.egg_trays} tray{form.egg_trays > 1 ? 's' : ''} + {form.egg_loose} loose · {form.eggs_dirty} dirty
            </div>
          )}
        </div>

        {/* Details */}
        <div className="content-panel" style={{ marginBottom: 20, padding: '16px 20px' }}>
          {form.broken_reasons.length > 0 && <SummaryRow label="Broken Reasons" value={form.broken_reasons.join(', ')} />}
          <SummaryRow label="Mortality" value={form.dead_birds} color={form.dead_birds > 0 ? 'var(--danger)' : undefined} />
          {form.mortality_causes.length > 0 && <SummaryRow label="Causes" value={form.mortality_causes.join(', ')} />}
          {isFeedShift(form.shift) && <SummaryRow label="Feed" value={`${form.feed_bags} bags / ${form.feed_kg} kg${form.feed_type ? ` (${form.feed_type})` : ''}`} />}
          <SummaryRow label="Water" value={form.water_checked ? `${form.water_type === 'medicine' ? 'Medicine' : 'Clean'}${form.water_liters > 0 ? ` — ${form.water_liters}L` : ''}` : 'Not checked'} />
          <SummaryRow label="Sick / Isolated" value={`${form.sick_birds}${form.sick_symptoms ? ` — ${form.sick_symptoms}` : ''}`} />
          <SummaryRow label="Medication" value={form.medication_given ? `${form.medication_name}${form.medication_dosage ? ` (${form.medication_dosage})` : ''}` : 'None'} />
          <SummaryRow label="Litter" value={form.litter_condition || '—'} />
          <SummaryRow label="Ventilation" value={form.ventilation || '—'} />
          {form.notes && <SummaryRow label="Notes" value={form.notes} />}
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 32 }}>
          <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setStep('log')}>
            Edit
          </button>
          <button className="btn-primary" style={{ flex: 2 }} onClick={submit} disabled={submitting}>
            {submitting ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                Submitting...
              </span>
            ) : 'Submit Log'}
          </button>
        </div>
      </div>
    );
  }

  // ── Logging Form ──
  return (
    <div className="page">
      {/* Header Bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)',
      }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 4 }}>{selectedRoom?.name}</h2>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '3px 10px', borderRadius: 'var(--radius-full)',
              background: 'var(--info-light)', color: 'var(--info)',
              fontSize: '0.72rem', fontWeight: 700,
            }}>
              <ClockIcon style={{ fontSize: '0.65rem' }} />
              {form.shift}
            </span>
            <span className="text-xs text-muted">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
        <button className="btn-secondary btn-small" onClick={() => setStep('setup')}>Change</button>
      </div>

      {confirmHigh && (
        <div className="modal-overlay" onClick={() => setConfirmHigh(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ color: 'var(--warning)', fontSize: '2.5rem', marginBottom: 8 }}><WarningIcon /></div>
              <h2 style={{ color: 'var(--warning)' }}>Unusually High Value</h2>
            </div>
            <p className="text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>
              You entered <strong>{form.dead_birds} dead birds</strong> for a single collection. Please confirm this is correct.
            </p>
            <div className="flex-gap">
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmHigh(null)}>Go Back & Fix</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => { setConfirmHigh(null); setStep('review'); }}>Yes, Correct</button>
            </div>
          </div>
        </div>
      )}

      {/* Section 1 — Eggs */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header"><div className="icon-box egg"><EggIcon /></div>Eggs Collected</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <div style={{ flex: 1 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Trays (×30)</label>
            <Stepper value={form.egg_trays} onChange={v => f('egg_trays', v)} />
          </div>
          <div style={{ flex: 1 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Loose Eggs</label>
            <Stepper value={form.egg_loose} onChange={v => f('egg_loose', v)} />
          </div>
        </div>
        <div className="egg-total-row">
          <span>Total eggs</span>
          <strong>{eggTotal.toLocaleString()}</strong>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <div style={{ flex: 1 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Good</label>
            <Stepper value={form.eggs_good} onChange={v => f('eggs_good', v)} />
          </div>
          <div style={{ flex: 1 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Dirty / Soft</label>
            <Stepper value={form.eggs_dirty} onChange={v => f('eggs_dirty', v)} />
          </div>
        </div>
      </div>

      {/* Section 2 — Broken Eggs */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header card-header-inline">
          <div className="icon-box broken"><BrokenEggIcon /></div>Broken Eggs
          <Stepper value={form.broken_eggs} onChange={v => f('broken_eggs', v)} />
        </div>
        {form.broken_eggs > 0 && (
          <div style={{ marginTop: 12 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Reason(s)</label>
            <div className="tag-group">
              {BROKEN_REASONS.map(r => (
                <span key={r} className={`tag ${form.broken_reasons.includes(r) ? 'active' : ''}`} onClick={() => toggleTag('broken_reasons', r)}>{r}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section 3 — Mortality */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header card-header-inline">
          <div className="icon-box mortality"><SkullIcon /></div>Dead Birds
          <Stepper value={form.dead_birds} onChange={v => f('dead_birds', v)} />
        </div>
        {form.dead_birds > 0 && (
          <div style={{ marginTop: 12 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Suspected Cause(s)</label>
            <div className="tag-group">
              {MORTALITY_CAUSES.map(c => (
                <span key={c} className={`tag ${form.mortality_causes.includes(c) ? 'active' : ''}`} onClick={() => toggleTag('mortality_causes', c)}>{c}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section 4 — Feed */}
      {isFeedShift(form.shift) && <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header"><div className="icon-box feed"><FeedIcon /></div>Feed Given</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <div style={{ flex: 1 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Bags</label>
            <Stepper value={form.feed_bags} onChange={v => f('feed_bags', v)} />
          </div>
          <div style={{ flex: 1 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Kg</label>
            <Stepper value={form.feed_kg} onChange={v => f('feed_kg', v)} />
          </div>
        </div>
        <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Feed Type</label>
        <div className="tag-group">
          {FEED_TYPES.map(t => (
            <span key={t} className={`tag ${form.feed_type === t ? 'active' : ''}`} onClick={() => f('feed_type', form.feed_type === t ? '' : t)}>{t}</span>
          ))}
        </div>
      </div>}

      {/* Section 5 — Water */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header"><div className="icon-box water"><WaterIcon /></div>Water</div>
        <div className="switch-row">
          <span>Drinkers cleaned & refilled?</span>
          <label className="switch">
            <input type="checkbox" checked={form.water_checked} onChange={e => f('water_checked', e.target.checked)} />
            <span className="slider"></span>
          </label>
        </div>
        {form.water_checked && (
          <>
            <div className="form-group mt-1">
              <label>Water Type</label>
              <div className="toggle-group">
                {['clean', 'medicine'].map(t => (
                  <button key={t} className={`toggle-btn ${form.water_type === t ? 'active' : ''}`} onClick={() => f('water_type', t)}>
                    {t === 'clean' ? 'Clean Water' : 'Medicine Water'}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group mt-1">
              <label>Liters added (optional)</label>
              <Stepper value={form.water_liters} onChange={v => f('water_liters', v)} step={5} />
            </div>
          </>
        )}
      </div>

      {/* Section 6 — Sick Birds */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header card-header-inline">
          <div className="icon-box hospital"><HospitalIcon /></div>Sick / Isolated
          <Stepper value={form.sick_birds} onChange={v => f('sick_birds', v)} />
        </div>
        {form.sick_birds > 0 && (
          <div style={{ marginTop: 12 }}>
            <label className="text-xs text-secondary" style={{ fontWeight: 600, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Symptoms</label>
            <div className="tag-group">
              {SICK_SYMPTOMS.map(sym => (
                <span key={sym} className={`tag ${form.sick_symptoms === sym ? 'active' : ''}`} onClick={() => f('sick_symptoms', form.sick_symptoms === sym ? '' : sym)}>{sym}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section 7 — Medication */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header"><div className="icon-box medicine"><MedicineIcon /></div>Medication & Vaccination</div>
        <div className="switch-row">
          <span>Gave medication/vitamins today?</span>
          <label className="switch">
            <input type="checkbox" checked={form.medication_given} onChange={e => f('medication_given', e.target.checked)} />
            <span className="slider"></span>
          </label>
        </div>
        {form.medication_given && (
          <>
            <div className="form-group mt-1">
              <label>Product Name</label>
              <input value={form.medication_name} onChange={e => f('medication_name', e.target.value)} placeholder="e.g., Tetracycline, Vitamin C" />
            </div>
            <div className="form-group">
              <label>Dosage</label>
              <input value={form.medication_dosage} onChange={e => f('medication_dosage', e.target.value)} placeholder="e.g., 5ml per liter of water" />
            </div>
          </>
        )}
      </div>

      {/* Section 8 — Environment */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header"><div className="icon-box temp"><ThermometerIcon /></div>Environment & Litter</div>
        <div className="form-group">
          <label>Litter Condition</label>
          <div className="toggle-group">
            {['Dry', 'Damp', 'Wet'].map(c => (
              <button key={c} className={`toggle-btn ${form.litter_condition === c ? 'active' : ''}`} onClick={() => f('litter_condition', form.litter_condition === c ? '' : c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Ventilation & Temperature</label>
          <div className="toggle-group">
            {['Good', 'Too Hot', 'Too Cold'].map(v => (
              <button key={v} className={`toggle-btn ${form.ventilation === v ? 'active' : ''}`} onClick={() => f('ventilation', form.ventilation === v ? '' : v)}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section 9 — Notes */}
      <div className="entry-card" style={{ marginBottom: 10 }}>
        <div className="card-header"><div className="icon-box note"><NoteIcon /></div>Daily Notes</div>
        <textarea
          rows={3}
          value={form.notes}
          onChange={e => f('notes', e.target.value)}
          placeholder="Any unusual events, observations, or issues..."
        />
      </div>

      <button className="btn-primary" onClick={goToReview} style={{ marginBottom: 48 }}>
        Review & Submit
      </button>
    </div>
  );
}

function SummaryRow({ label, value, color }) {
  return (
    <div className="summary-row">
      <span className="label">{label}</span>
      <span className="value" style={{ color }}>{value}</span>
    </div>
  );
}
