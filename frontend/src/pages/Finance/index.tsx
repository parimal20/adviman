import React from 'react';
import { Typography, Box } from '@mui/material';

const FinancePage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Finance Management
      </Typography>
      <Typography variant="body1">
        Finance functionality will be implemented here.
      </Typography>
    </Box>
  );
};

export default FinancePage;