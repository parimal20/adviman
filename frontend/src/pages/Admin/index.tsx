import React from 'react';
import { Box, Tabs, Tab, Typography } from '@mui/material';
import LookupManagement from './LookupManagement';
import UserManagement from './UserManagement';

const AdminPage: React.FC = () => {
  const [tab, setTab] = React.useState(0);
  return (
    <Box>
      <Typography variant="h5" gutterBottom>Admin</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="admin tabs" sx={{ mb: 2 }}>
        <Tab label="Lookup Management" />
        <Tab label="User Management (Roles)" />
      </Tabs>
      <Box>
        {tab === 0 && <LookupManagement />}
        {tab === 1 && <UserManagement />}
      </Box>
    </Box>
  );
};

export default AdminPage;
