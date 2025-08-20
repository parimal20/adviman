import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Container, Box, Button } from '@mui/material';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import HRMSPage from './pages/HRMS';
import FinancePage from './pages/Finance';
import ProjectsPage from './pages/Projects';
import TravelPage from './pages/Travel';
import SalesPage from './pages/Sales';
import LoginPage from './pages/Login';
import ChangePassword from './pages/ChangePassword';
import AdminPage from './pages/Admin/index';
import { hasAdminPerm, hasPerm, getClaims } from './services/auth';
import { isAuthenticated, clearToken } from './services/auth';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [authed, setAuthed] = React.useState<boolean>(isAuthenticated());
  const claims = getClaims();
  const apps = (claims?.app_access as string[] | undefined) || [];
  const isAdmin = hasAdminPerm();
  React.useEffect(() => {
    const onAuthChanged = () => setAuthed(isAuthenticated());
    window.addEventListener('auth-changed', onAuthChanged);
    return () => window.removeEventListener('auth-changed', onAuthChanged);
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ flexGrow: 1 }}>
          <AppBar
            position="static"
            sx={{
              background: 'linear-gradient(90deg, #0b3d60 0%, #0a5c8f 100%)',
              color: '#fff',
            }}
            elevation={1}
          >
            <Toolbar sx={{ minHeight: 56 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
                <img src="/logo.png" alt="AdvinoManager" style={{ height: 36, display: 'block' }} />
              </Box>
              {authed ? (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button color="inherit" component={Link} to="/change-password">Change Password</Button>
                  <Button color="inherit" onClick={() => { clearToken(); }}>Logout</Button>
                </Box>
              ) : (
                <Button color="inherit" component={Link} to="/login">Login</Button>
              )}
            </Toolbar>
          </AppBar>
          {authed && <Navigation />}
          <Container maxWidth="lg" sx={{ mt: 3, mb: 4 }}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={
                authed ? <Dashboard /> : <Navigate to="/login" replace />
              } />
              <Route path="/hrms" element={authed ? ((isAdmin || apps.includes('HRMS')) ? <HRMSPage /> : <Navigate to="/" replace />) : <Navigate to="/login" replace />} />
              <Route path="/finance" element={authed ? ((isAdmin || apps.includes('Finance')) ? <FinancePage /> : <Navigate to="/" replace />) : <Navigate to="/login" replace />} />
              <Route path="/projects" element={authed ? ((isAdmin || apps.includes('Projects')) ? <ProjectsPage /> : <Navigate to="/" replace />) : <Navigate to="/login" replace />} />
              <Route path="/sales" element={authed ? ((isAdmin || (apps.includes('Sales') && hasPerm('sales:read'))) ? <SalesPage /> : <Navigate to="/" replace />) : <Navigate to="/login" replace />} />
              <Route path="/travel" element={authed ? ((isAdmin || apps.includes('Travel')) ? <TravelPage /> : <Navigate to="/" replace />) : <Navigate to="/login" replace />} />
              <Route path="/change-password" element={authed ? <ChangePassword /> : <Navigate to="/login" replace />} />
              <Route
                path="/admin"
                element={
                  authed ? (hasAdminPerm() ? <AdminPage /> : <Navigate to="/" replace />) : <Navigate to="/login" replace />
                }
              />
            </Routes>
          </Container>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;