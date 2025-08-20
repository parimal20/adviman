import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Alert,
  CircularProgress,
  Fab,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  FilterList,
  TrendingUp,
  Schedule,
  AttachMoney
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import {
  fetchOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  setFilters,
  Opportunity
} from '../../store/slices/opportunitySlice';
import { fetchUsers } from '../../store/slices/userSlice';

const OPPORTUNITY_STAGES = [
  'Lead',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Closed Won',
  'Closed Lost'
];

const OPPORTUNITY_STATUS = [
  'Active',
  'On Hold',
  'Cancelled',
  'Completed'
];

interface OpportunityFormData {
  title: string;
  description: string;
  value: number;
  currency: string;
  stage: string;
  status: string;
  probability: number;
  assigned_to_id: number;
  company_id: number;
  expected_close_date: string;
}

const OpportunityPipeline: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { opportunities, loading, error, filters } = useSelector(
    (state: RootState) => state.opportunities
  );
  const { users } = useSelector((state: RootState) => state.users);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [formData, setFormData] = useState<OpportunityFormData>({
    title: '',
    description: '',
    value: 0,
    currency: 'USD',
    stage: 'Lead',
    status: 'Active',
    probability: 50,
    assigned_to_id: 0,
    company_id: 1,
    expected_close_date: ''
  });

  useEffect(() => {
    dispatch(fetchOpportunities(filters));
    dispatch(fetchUsers());
  }, [dispatch, filters]);

  const handleCreate = () => {
    setSelectedOpportunity(null);
    setFormData({
      title: '',
      description: '',
      value: 0,
      currency: 'USD',
      stage: 'Lead',
      status: 'Active',
      probability: 50,
      assigned_to_id: 0,
      company_id: 1,
      expected_close_date: ''
    });
    setDialogOpen(true);
  };

  const handleEdit = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setFormData({
      title: opportunity.title,
      description: opportunity.description,
      value: opportunity.value,
      currency: opportunity.currency,
      stage: opportunity.stage,
      status: opportunity.status,
      probability: opportunity.probability,
      assigned_to_id: opportunity.assigned_to_id,
      company_id: opportunity.company_id,
      expected_close_date: opportunity.expected_close_date.split('T')[0]
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (selectedOpportunity) {
      await dispatch(updateOpportunity({ id: selectedOpportunity.id, ...formData }));
    } else {
      await dispatch(createOpportunity(formData));
    }
    setDialogOpen(false);
    dispatch(fetchOpportunities(filters));
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this opportunity?')) {
      await dispatch(deleteOpportunity(id));
      dispatch(fetchOpportunities(filters));
    }
  };

  const getStageColor = (stage: string) => {
    const colors: { [key: string]: 'default' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning' } = {
      'Lead': 'info',
      'Qualified': 'primary',
      'Proposal': 'warning',
      'Negotiation': 'secondary',
      'Closed Won': 'success',
      'Closed Lost': 'error'
    };
    return colors[stage] || 'default';
  };

  const totalValue = opportunities.reduce((sum, opp) => sum + opp.value, 0);
  const averageValue = opportunities.length > 0 ? totalValue / opportunities.length : 0;
  const averageProbability = opportunities.length > 0 
    ? opportunities.reduce((sum, opp) => sum + opp.probability, 0) / opportunities.length 
    : 0;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Sales Pipeline
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleCreate}
        >
          New Opportunity
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <AttachMoney color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Total Pipeline Value
                  </Typography>
                  <Typography variant="h5">
                    ${totalValue.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TrendingUp color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Average Deal Size
                  </Typography>
                  <Typography variant="h5">
                    ${averageValue.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Schedule color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Average Probability
                  </Typography>
                  <Typography variant="h5">
                    {averageProbability.toFixed(1)}%
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <FilterList sx={{ mr: 1 }} />
            Filters
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Stage</InputLabel>
                <Select
                  value={filters.stage || ''}
                  label="Stage"
                  onChange={(e) => dispatch(setFilters({ ...filters, stage: e.target.value }))}
                >
                  <MenuItem value="">All Stages</MenuItem>
                  {OPPORTUNITY_STAGES.map(stage => (
                    <MenuItem key={stage} value={stage}>{stage}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status || ''}
                  label="Status"
                  onChange={(e) => dispatch(setFilters({ ...filters, status: e.target.value }))}
                >
                  <MenuItem value="">All Status</MenuItem>
                  {OPPORTUNITY_STATUS.map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Assigned To</InputLabel>
                <Select
                  value={filters.assigned_to || ''}
                  label="Assigned To"
                  onChange={(e) => dispatch(setFilters({ ...filters, assigned_to: Number(e.target.value) }))}
                >
                  <MenuItem value="">All Users</MenuItem>
                  {users.map(user => (
                    <MenuItem key={user.id} value={user.id}>{user.full_name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Opportunities Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Opportunities ({opportunities.length})
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Stage</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Probability</TableCell>
                  <TableCell>Assigned To</TableCell>
                  <TableCell>Expected Close</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {opportunities.map((opportunity) => (
                  <TableRow key={opportunity.id}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {opportunity.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {opportunity.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      ${opportunity.value.toLocaleString()} {opportunity.currency}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={opportunity.stage} 
                        color={getStageColor(opportunity.stage)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{opportunity.status}</TableCell>
                    <TableCell>{opportunity.probability}%</TableCell>
                    <TableCell>{opportunity.assigned_to?.full_name}</TableCell>
                    <TableCell>
                      {new Date(opportunity.expected_close_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(opportunity)} size="small">
                        <Edit />
                      </IconButton>
                      <IconButton 
                        onClick={() => handleDelete(opportunity.id)} 
                        size="small"
                        color="error"
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedOpportunity ? 'Edit Opportunity' : 'Create New Opportunity'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="Value"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Currency"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Stage</InputLabel>
                <Select
                  value={formData.stage}
                  label="Stage"
                  onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                >
                  {OPPORTUNITY_STAGES.map(stage => (
                    <MenuItem key={stage} value={stage}>{stage}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  label="Status"
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  {OPPORTUNITY_STATUS.map(status => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="Probability (%)"
                value={formData.probability}
                onChange={(e) => setFormData({ ...formData, probability: Number(e.target.value) })}
                inputProps={{ min: 0, max: 100 }}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Assigned To</InputLabel>
                <Select
                  value={formData.assigned_to_id}
                  label="Assigned To"
                  onChange={(e) => setFormData({ ...formData, assigned_to_id: Number(e.target.value) })}
                >
                  {users.map(user => (
                    <MenuItem key={user.id} value={user.id}>{user.full_name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                label="Expected Close Date"
                value={formData.expected_close_date}
                onChange={(e) => setFormData({ ...formData, expected_close_date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {selectedOpportunity ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OpportunityPipeline;
