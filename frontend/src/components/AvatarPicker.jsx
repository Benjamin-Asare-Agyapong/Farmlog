import { AVATAR_OPTIONS, avatarUrl } from '../utils/avatar';

export default function AvatarPicker({ value, name, onChange }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <img
          src={avatarUrl(value, name)}
          alt="Selected avatar"
          style={{ width: 56, height: 56, borderRadius: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
        />
        <div className="text-xs text-muted">
          {value ? 'Tap another avatar to change it.' : 'Pick an avatar below, or keep the automatic one.'}
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              style={{ display: 'block', marginTop: 4, padding: 0, background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer' }}
            >
              Use automatic avatar
            </button>
          )}
        </div>
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))', gap: 8,
        maxHeight: 176, overflowY: 'auto', padding: 6,
        border: '1px solid var(--border)', borderRadius: 12, background: 'var(--muted)',
      }}>
        {AVATAR_OPTIONS.map(option => (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            aria-label={`Avatar ${option}`}
            aria-pressed={value === option}
            style={{
              padding: 0, border: 'none', background: 'none', cursor: 'pointer',
              borderRadius: 12, lineHeight: 0,
              outline: value === option ? '3px solid var(--primary)' : 'none', outlineOffset: 1,
            }}
          >
            <img src={avatarUrl(option)} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '1', borderRadius: 12 }} />
          </button>
        ))}
      </div>
    </div>
  );
}
