import React, { useEffect, useState } from 'react';
import { AuthService } from '../services/AuthService';
import { ShieldAlert, Plus, Trash2, ShieldCheck, Mail, UserPlus, AlertCircle } from 'lucide-react';

export const AdminUsersView: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Clerk');
  const [password, setPassword] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await AuthService.getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await AuthService.createUser({
        username,
        fullName,
        email,
        role,
        password
      });

      setSuccess(`User "${username}" created successfully!`);
      // Reset form
      setUsername('');
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('Clerk');

      // Reload list
      await loadUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleDeleteUser = async (userId: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete user: ${name}?`)) return;
    setError('');
    setSuccess('');

    try {
      await AuthService.deleteUser(userId);
      setSuccess(`User "${name}" deleted successfully!`);
      await loadUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 340px', gap: '32px', maxWidth: '1100px', margin: '0 auto' }}>
      
      {/* Users List Panel */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={24} style={{ color: 'var(--secondary)' }} /> Staff Account Management
        </h3>

        {success && (
          <div style={{ background: 'rgba(40, 167, 73, 0.15)', border: '1px solid rgba(40, 167, 73, 0.4)', color: '#6bff85', borderRadius: '8px', padding: '12px', marginBottom: '20px', fontSize: '0.9rem' }}>
            {success}
          </div>
        )}
        {error && (
          <div style={{ background: 'rgba(220, 53, 69, 0.15)', border: '1px solid rgba(220, 53, 69, 0.4)', color: '#ff6b7b', borderRadius: '8px', padding: '12px', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Loading users list...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px 8px' }}>Username</th>
                  <th style={{ padding: '12px 8px' }}>Full Name</th>
                  <th style={{ padding: '12px 8px' }}>Role</th>
                  <th style={{ padding: '12px 8px' }}>Email</th>
                  <th style={{ padding: '12px 8px' }}>Last Login</th>
                  <th style={{ padding: '12px 8px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.userId} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>{u.username}</td>
                    <td style={{ padding: '12px 8px' }}>{u.fullName}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span className={`badge badge-${u.role === 'Admin' ? 'cancelled' : u.role === 'Manager' ? 'pending' : 'shipped'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={{ padding: '12px 8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                      <button 
                        className="btn-secondary"
                        disabled={u.username === 'admin'} // Protect primary admin account from deletion
                        onClick={() => handleDeleteUser(u.userId, u.username)}
                        style={{ padding: '6px 10px', color: u.username === 'admin' ? 'var(--text-muted)' : 'var(--status-cancelled)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create User Form Panel */}
      <div className="glass-panel" style={{ height: 'fit-content' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UserPlus size={20} style={{ color: 'var(--secondary)' }} /> Create Account
        </h3>

        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              USERNAME
            </label>
            <input
              type="text"
              placeholder="e.g. janesmith"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              FULL NAME
            </label>
            <input
              type="text"
              placeholder="e.g. Jane Smith"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              placeholder="e.g. jane@bookstore.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              ROLE
            </label>
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Cashier">Cashier</option>
              <option value="Clerk">Clerk</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              PASSWORD
            </label>
            <input
              type="password"
              placeholder="Min 6 characters..."
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} /> Create User
          </button>
        </form>
      </div>

    </div>
  );
};
