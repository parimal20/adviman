import React from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { hasAdminPerm, getClaims, hasPerm } from '../services/auth';
import { Link, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const location = useLocation();
  const [value, setValue] = React.useState(0);
  const claims = getClaims();
  const apps: string[] = (claims?.app_access as string[] | undefined) || [];
  const isAdmin = hasAdminPerm();

  React.useEffect(() => {
    const pathToValue: Record<string, number> = {
      '/': 0,
      '/hrms': 1,
      '/finance': 2,
      '/projects': 3,
      '/sales': 4,
      '/travel': 5,
    };
    setValue(pathToValue[location.pathname] || 0);
  }, [location.pathname]);

  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Tabs value={value} aria-label="navigation tabs">
        <Tab label="Dashboard" component={Link} to="/" />
        {(isAdmin || apps.includes('HRMS')) && <Tab label="HRMS" component={Link} to="/hrms" />}
        {(isAdmin || apps.includes('Finance')) && <Tab label="Finance" component={Link} to="/finance" />}
        {(isAdmin || apps.includes('Projects')) && <Tab label="Projects" component={Link} to="/projects" />}
        {(isAdmin || (apps.includes('Sales') && hasPerm('sales:read'))) && <Tab label="Sales & Marketing" component={Link} to="/sales" />}
        {(isAdmin || apps.includes('Travel')) && <Tab label="Travel & Expense" component={Link} to="/travel" />}
        {isAdmin && <Tab label="Admin" component={Link} to="/admin" />}
      </Tabs>
    </Box>
  );
};

export default Navigation;
