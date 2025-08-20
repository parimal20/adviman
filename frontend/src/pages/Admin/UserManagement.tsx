import { Box, Typography, Card, CardContent, Button, TextField, Grid, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Select, MenuItem, InputLabel, FormControl, FormControlLabel, Switch, Chip, OutlinedInput } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchUsers, createUser, updateUser, deleteUser, type User } from '../../store/slices/userSlice';
import React from 'react';
import { apiUrl } from '../../config';
import { apiFetch, hasAdminPerm, getClaims } from '../../services/auth';

type Role = { id: number; name: string };

const UserManagement: React.FC = () => {
  const dispatch = useAppDispatch();
  const { users, loading, error } = useAppSelector(s => s.users);
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<User | null>(null);
  const [form, setForm] = React.useState<Partial<User> & { password?: string }>({
    username: '', email: '', full_name: '', department: '', is_active: true, manager_id: undefined, app_access: [],
    password: '',
  });
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = React.useState(false);
  const [rolesError, setRolesError] = React.useState<string | null>(null);
  const [departments, setDepartments] = React.useState<string[]>([]);
  const [departmentsError, setDepartmentsError] = React.useState<string | null>(null);
  const claims = getClaims();

  React.useEffect(() => { dispatch(fetchUsers()); }, [dispatch]);

  React.useEffect(() => {
    const loadRoles = async () => {
      try {
        setRolesLoading(true);
        setRolesError(null);
        const res = await apiFetch(apiUrl('/sales/roles/'));
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as Role[];
        setRoles(data);
      } catch (e: any) {
        setRolesError('Failed to load roles');
      } finally {
        setRolesLoading(false);
      }
    };
    loadRoles();
  }, []);

  // Load department lookup values (admin endpoint shows all; regular lookup returns by category)
  React.useEffect(() => {
    const loadDepartments = async () => {
      try {
        setDepartmentsError(null);
        // Try admin listing first (ensures all values incl inactive if needed)
        const res = await apiFetch(apiUrl('/sales/admin/lookup/'));
        if (res.ok) {
          const data = await res.json();
          const vals = (data as any[])
            .filter(v => v.category === 'department' && v.is_active !== false)
            .map(v => (v.display_name || v.value)) as string[];
          setDepartments(vals);
          return;
        }
        // fallback: public lookup by category
        const res2 = await apiFetch(apiUrl('/sales/lookup/department'));
        if (res2.ok) {
          const data2 = await res2.json();
          const vals2 = (data2 as any[]).map(v => (v.display_name || v.value)) as string[];
          setDepartments(vals2);
        }
      } catch (e) {
        setDepartmentsError('Failed to load departments');
      }
    };
    loadDepartments();
  }, []);

  const onSave = async () => {
    const payload: any = { ...form };
    // Frontend validation: for non-admin/non-manager roles, require manager_id
    const selectedRole = roles.find(r => r.id === payload.role_id);
    const roleName = selectedRole?.name?.toLowerCase();
    if (roleName && roleName !== 'admin' && roleName !== 'manager' && (payload.manager_id === null || payload.manager_id === undefined)) {
      alert('Manager is required for this role. Please select a manager.');
      return;
    }
    if (editing) {
      if (!payload.password) delete payload.password; // don't send empty password
      await dispatch(updateUser({ id: editing.id, ...payload }));
    } else {
      if (!payload.password) {
        alert('Please provide a password for the new user');
        return;
      }
      await dispatch(createUser(payload));
    }
    setOpen(false); setEditing(null);
  };

  const onResetPassword = async () => {
    if (!editing) return;
    const pwd = form.password?.trim();
    if (!pwd) {
      alert('Please enter a new password in the Password field before resetting.');
      return;
    }
    try {
      const res = await apiFetch(apiUrl(`/sales/users/${editing.id}/reset-password`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd }),
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Password reset successfully');
      setForm({ ...form, password: '' });
    } catch (e: any) {
      alert(e?.message || 'Failed to reset password');
    }
  };

  const onDelete = async (id: number) => {
    if (window.confirm('Delete user?')) await dispatch(deleteUser(id));
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>User Management (Roles)</Typography>
  {loading && <Alert severity="info" sx={{ mb: 2 }}>Loading users...</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Button variant="contained" onClick={() => { setForm({ username: '', email: '', full_name: '', department: '', is_active: true, manager_id: undefined, app_access: [], password: '' }); setEditing(null); setOpen(true); }}>Add User</Button>
        </CardContent>
      </Card>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Username</TableCell>
            <TableCell>Full Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Department</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map(u => (
            <TableRow key={u.id}>
              <TableCell>{u.username}</TableCell>
              <TableCell>{u.full_name}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>{u.role?.name || '-'}</TableCell>
              <TableCell>{u.department}</TableCell>
              <TableCell>{u.is_active ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>
                <Button size="small" onClick={() => { setEditing(u); setForm(u); setOpen(true); }}>Edit</Button>
                <Button size="small" color="error" onClick={() => onDelete(u.id)}>Delete</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit User' : 'Add User'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Username (display only)" value={form.username || ''} onChange={e => setForm({ ...form, username: e.target.value })} helperText="Email is used for login; username is optional for display" /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth label="Full Name" value={form.full_name || ''} onChange={e => setForm({ ...form, full_name: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth type="email" label="Email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="password" label={editing ? 'New Password (optional)' : 'Password'}
                         value={form.password ?? ''}
                         onChange={e => setForm({ ...form, password: e.target.value })}
                         placeholder={editing ? 'Leave blank to keep current' : ''}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              {departments && departments.length > 0 ? (
                <FormControl fullWidth>
                  <InputLabel id="dept-label">Department</InputLabel>
                  <Select labelId="dept-label" label="Department" value={form.department || ''} onChange={(e) => setForm({ ...form, department: e.target.value as string })}>
                    <MenuItem value="">None</MenuItem>
                    {departments.map(d => (
                      <MenuItem key={d} value={d}>{d}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <TextField fullWidth label="Department" value={form.department || ''} onChange={e => setForm({ ...form, department: e.target.value })} />
              )}
              {departmentsError && <Alert severity="warning" sx={{ mt: 1 }}>{departmentsError}</Alert>}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="manager-label">Manager</InputLabel>
                <Select labelId="manager-label" label="Manager" value={form.manager_id ?? ''} onChange={(e) => setForm({ ...form, manager_id: e.target.value ? Number(e.target.value) : null })}>
                  <MenuItem value="">None</MenuItem>
                  {users
                    .filter(u => u.id !== editing?.id)
                    .filter(u => (u.role?.name?.toLowerCase?.() === 'admin' || u.role?.name?.toLowerCase?.() === 'manager'))
                    .map(u => (
                    <MenuItem key={u.id} value={u.id}>{u.full_name} ({u.email})</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="apps-label">App Access</InputLabel>
                <Select
                  labelId="apps-label"
                  multiple
                  value={form.app_access as string[] || []}
                  onChange={(e) => setForm({ ...form, app_access: (e.target.value as string[]) })}
                  input={<OutlinedInput label="App Access" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {(selected as string[]).map((value) => (
                        <Chip key={value} label={value} />
                      ))}
                    </Box>
                  )}
                >
                  {['HRMS','Finance','Projects','Sales','Travel'].map(app => (
                    <MenuItem key={app} value={app}>{app}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel control={<Switch checked={!!form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} />} label="Active" />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="role-label">Role</InputLabel>
                <Select labelId="role-label" label="Role" value={form.role_id ?? ''} onChange={(e) => setForm({ ...form, role_id: e.target.value as any })} disabled={rolesLoading}>
                  <MenuItem value="">None</MenuItem>
                  {roles.map(r => (
                    <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              {rolesError && <Alert severity="warning" sx={{ mt: 1 }}>{rolesError}</Alert>}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          {editing && hasAdminPerm() && (
            <Button color="warning" onClick={onResetPassword} title="Admin-only">Reset Password</Button>
          )}
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={onSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;
