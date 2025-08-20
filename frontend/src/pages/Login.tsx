import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Box, Button, Paper, Stack, TextField, Typography, Alert } from '@mui/material';
import { isAuthenticated, login } from '../services/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const DEFAULT_DOMAIN = 'advinonex.com';

  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
  await login(username, password);
  navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Paper sx={{ p: 4, width: 360 }} elevation={3} component="form" onSubmit={onSubmit}>
        <Stack spacing={2}>
          <Typography variant="h6" align="center">Sign in</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Username"
            type="text"
            placeholder={`name@${DEFAULT_DOMAIN}`}
            value={username}
            onChange={(e) => {
              const val = e.target.value;
              // If user types '@' at the end, auto-complete the domain for convenience
              if (val.endsWith('@')) {
                setUsername(`${val}${DEFAULT_DOMAIN}`);
              } else {
                setUsername(val);
              }
            }}
            autoFocus
            fullWidth
          />
          <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth />
          <Button type="submit" variant="contained" disabled={loading} fullWidth>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
