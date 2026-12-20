import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import AvatarPicker from './AvatarPicker';

export default function ProfileModal({ onClose }) {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: '', avatar: user.avatar || '', current_password: '', new_password: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/profile')
      .then(p => setForm(f => ({ ...f, name: p.name, email: p.email, avatar: p.avatar || '' })))
      .catch(err => toast.error(err.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api.put('/admin/profile', form);
      login(data.user, data.token);
      toast.success('Profile updated');
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Rendered on <body>: the header's backdrop-filter would otherwise trap the fixed overlay inside the header.
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Edit Profile</h2>
        <form onSubmit={save}>
          <div className="form-group">
            <label>Avatar</label>
            <AvatarPicker value={form.avatar} name={form.name} onChange={avatar => setForm({ ...form, avatar })} />
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input required value={form.name} onChange={set('name')} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input required type="email" value={form.email} onChange={set('email')} />
          </div>
          <div className="form-group">
            <label>New Password (leave blank to keep current)</label>
            <input type="password" minLength={6} autoComplete="new-password" value={form.new_password} onChange={set('new_password')} />
          </div>
          {form.new_password && (
            <div className="form-group">
              <label>Current Password</label>
              <input required type="password" autoComplete="current-password" value={form.current_password} onChange={set('current_password')} />
            </div>
          )}
          <div className="flex-gap" style={{ marginTop: 8 }}>
            <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
