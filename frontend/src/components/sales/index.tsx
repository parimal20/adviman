import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Stack,
  IconButton,
  Menu,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  CircularProgress,
  Dialog,
  Badge,
  TextField,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import {
  Add as AddIcon,
  ViewList as ListViewIcon,
  ViewModule as CardViewIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assessment as ReportsIcon,
  Business as OpportunityIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import OpportunityDetailModal from './OpportunityDetailModal';
import AnalyticsReportsTab from './AnalyticsReportsTab';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface Opportunity {
  id: string;
  title: string;
  client: string;
  value: number;
  stage: string;
  probability: number;
  expected_close_date: string;
  assigned_to: string;
  created_at: string;
  description?: string;
  health_score?: number;
  risk_level?: string;
  last_activity?: string;
  total_activities?: number;
  total_proposals?: number;
  active_workflows?: number;
}

const EnhancedSales: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  // approvals removed
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    setLoading(true);
    setError(null);
    try {
      // Mock data with enhanced intelligence fields
      const mockOpportunities: Opportunity[] = [
        {
          id: 'EMS25124',
          title: 'Indorama Nigeria EDMS Frequency Based Load Shedding',
          client: 'Indorama Nigeria',
          value: 1573740,
          stage: 'Proposal',
          probability: 75,
          expected_close_date: '2025-08-30',
          assigned_to: 'Apurv Patel',
          created_at: '2025-07-15T08:30:00Z',
          description: 'Complete EDMS solution with frequency-based load shedding capabilities',
          health_score: 85,
          risk_level: 'Low',
          last_activity: '2025-08-10T14:30:00Z',
          total_activities: 23,
          total_proposals: 3,
          active_workflows: 1
        },
        {
          id: 'REA25101',
          title: 'ACME Solar PV PPC',
          client: 'ACME Corporation',
          value: 81378800,
          stage: 'Negotiation',
          probability: 60,
          expected_close_date: '2025-09-15',
          assigned_to: 'Vidhyanand Sharma',
          created_at: '2025-06-20T10:15:00Z',
          description: 'Solar PV Power Plant Control System',
          health_score: 72,
          risk_level: 'Medium',
          last_activity: '2025-08-09T16:20:00Z',
          total_activities: 31,
          total_proposals: 2,
          active_workflows: 2
        },
        {
          id: 'EMS25126',
          title: 'HPL Haldia SS22 Phenol SAS and ECMS Engineering',
          client: 'HPL Limited',
          value: 4250000,
          stage: 'Qualification',
          probability: 45,
          expected_close_date: '2025-10-20',
          assigned_to: 'Nikunj Shah',
          created_at: '2025-07-01T14:00:00Z',
          description: 'Safety Alert System and Energy Control Management System',
          health_score: 58,
          risk_level: 'High',
          last_activity: '2025-08-08T11:15:00Z',
          total_activities: 18,
          total_proposals: 1,
          active_workflows: 1
        },
        {
          id: 'IND25142',
          title: 'Reliance Jamnagar Refinery DCS Upgrade',
          client: 'Reliance Industries',
          value: 15760000,
          stage: 'Technical Review',
          probability: 80,
          expected_close_date: '2025-09-30',
          assigned_to: 'Ravi Kumar',
          created_at: '2025-07-22T09:45:00Z',
          description: 'Complete DCS upgrade for refinery operations',
          health_score: 92,
          risk_level: 'Low',
          last_activity: '2025-08-10T10:30:00Z',
          total_activities: 35,
          total_proposals: 4,
          active_workflows: 2
        },
        {
          id: 'POW25108',
          title: 'NTPC Kudgi SCADA Enhancement',
          client: 'NTPC Limited',
          value: 8900000,
          stage: 'Commercial Discussion',
          probability: 65,
          expected_close_date: '2025-10-15',
          assigned_to: 'Suresh Mehta',
          created_at: '2025-06-10T13:20:00Z',
          description: 'SCADA system enhancement for power plant operations',
          health_score: 78,
          risk_level: 'Medium',
          last_activity: '2025-08-09T15:45:00Z',
          total_activities: 27,
          total_proposals: 2,
          active_workflows: 1
        }
      ];
      
      setOpportunities(mockOpportunities);
    } catch (err) {
      setError('Failed to fetch opportunities');
      console.error('Error fetching opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleViewModeChange = (
    event: React.MouseEvent<HTMLElement>,
    newMode: 'card' | 'table'
  ) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, opportunity: Opportunity) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
    setSelectedOpportunity(opportunity);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setSelectedOpportunity(null);
  };

  const handleViewDetails = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setDetailModalOpen(true);
    handleMenuClose();
  };

  const handleEditOpportunity = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setEditDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteOpportunity = (opportunity: Opportunity) => {
    // Implement delete functionality
    console.log('Delete opportunity:', opportunity.id);
    handleMenuClose();
  };

  const getHealthColor = (score?: number) => {
    if (!score) return 'default';
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getRiskColor = (level?: string) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'success';
      case 'medium': return 'warning';
      case 'high': return 'error';
      default: return 'default';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch = opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         opp.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         opp.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = !stageFilter || opp.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  const renderOpportunityCard = (opportunity: Opportunity) => (
    <Grid item xs={12} sm={6} md={4} key={opportunity.id}>
      <Card 
        sx={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          cursor: 'pointer',
          '&:hover': { elevation: 4 }
        }}
        onClick={() => handleViewDetails(opportunity)}
      >
        <CardContent sx={{ flex: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', flex: 1 }}>
              {opportunity.title}
            </Typography>
            <IconButton
              size="small"
              onClick={(e) => handleMenuOpen(e, opportunity)}
              sx={{ ml: 1 }}
            >
              <MoreIcon />
            </IconButton>
          </Box>
          
          <Stack spacing={1.5}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Client: {opportunity.client}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ID: {opportunity.id}
              </Typography>
            </Box>
            
            <Box>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {formatCurrency(opportunity.value)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Expected: {new Date(opportunity.expected_close_date).toLocaleDateString()}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip 
                label={opportunity.stage} 
                color="primary" 
                size="small" 
              />
              <Chip 
                label={`${opportunity.probability}%`} 
                color="info" 
                size="small" 
              />
              {opportunity.health_score && (
                <Chip 
                  label={`Health: ${opportunity.health_score}`} 
                  color={getHealthColor(opportunity.health_score)} 
                  size="small" 
                />
              )}
              {opportunity.risk_level && (
                <Chip 
                  label={`Risk: ${opportunity.risk_level}`} 
                  color={getRiskColor(opportunity.risk_level)} 
                  size="small" 
                />
              )}
            </Stack>

            <Box>
              <Typography variant="body2" color="text.secondary">
                Assigned to: {opportunity.assigned_to}
              </Typography>
              {opportunity.total_activities && (
                <Typography variant="body2" color="text.secondary">
                  Activities: {opportunity.total_activities} | Proposals: {opportunity.total_proposals} | Workflows: {opportunity.active_workflows}
                </Typography>
              )}
            </Box>
          </Stack>
        </CardContent>
        
        <CardActions>
          <Button size="small" startIcon={<ViewIcon />}>
            View Details
          </Button>
          <Button size="small" startIcon={<EditIcon />}>
            Edit
          </Button>
        </CardActions>
      </Card>
    </Grid>
  );

  const renderTableView = () => (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <Box sx={{ maxHeight: 600, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f5f5f5', position: 'sticky', top: 0, zIndex: 1 }}>
            <tr>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Opportunity</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Client</th>
              <th style={{ padding: '12px', textAlign: 'right', borderBottom: '1px solid #ddd' }}>Value</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Stage</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Probability</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Health</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOpportunities.map((opportunity) => (
              <tr key={opportunity.id} style={{ cursor: 'pointer' }} onClick={() => handleViewDetails(opportunity)}>
                <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {opportunity.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {opportunity.id}
                    </Typography>
                  </Box>
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                  <Typography variant="body2">
                    {opportunity.client}
                  </Typography>
                </td>
                <td style={{ padding: '12px', textAlign: 'right', borderBottom: '1px solid #eee' }}>
                  <Typography variant="body2" fontWeight="bold">
                    {formatCurrency(opportunity.value)}
                  </Typography>
                </td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                  <Chip label={opportunity.stage} color="primary" size="small" />
                </td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                  <Chip label={`${opportunity.probability}%`} color="info" size="small" />
                </td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                  {opportunity.health_score && (
                    <Chip 
                      label={opportunity.health_score} 
                      color={getHealthColor(opportunity.health_score)} 
                      size="small" 
                    />
                  )}
                </td>
                <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, opportunity)}
                  >
                    <MoreIcon />
                  </IconButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </Paper>
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="enhanced sales management tabs"
          sx={{ px: 2 }}
        >
          <Tab 
            icon={<OpportunityIcon />} 
            iconPosition="start" 
            label="Opportunities" 
          />
          {/* My Approvals tab removed */}
          <Tab 
            icon={<ReportsIcon />} 
            iconPosition="start" 
            label="Analytics & Reports" 
          />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        {/* Opportunities Tab */}
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h4">Sales Opportunities</Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={handleViewModeChange}
                size="small"
              >
                <ToggleButton value="card">
                  <CardViewIcon />
                </ToggleButton>
                <ToggleButton value="table">
                  <ListViewIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchOpportunities}
              >
                Refresh
              </Button>
              
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setAddDialogOpen(true)}
              >
                Add Opportunity
              </Button>
            </Stack>
          </Box>

          {/* Search and Filters */}
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search opportunities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Stage</InputLabel>
                <Select
                  value={stageFilter}
                  label="Stage"
                  onChange={(e) => setStageFilter(e.target.value)}
                >
                  <MenuItem value="">All Stages</MenuItem>
                  <MenuItem value="Qualification">Qualification</MenuItem>
                  <MenuItem value="Proposal">Proposal</MenuItem>
                  <MenuItem value="Negotiation">Negotiation</MenuItem>
                  <MenuItem value="Technical Review">Technical Review</MenuItem>
                  <MenuItem value="Commercial Discussion">Commercial Discussion</MenuItem>
                  <MenuItem value="Closed Won">Closed Won</MenuItem>
                  <MenuItem value="Closed Lost">Closed Lost</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                size="medium"
              >
                More Filters
              </Button>
            </Grid>
          </Grid>

          {loading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
              <Button onClick={fetchOpportunities} sx={{ ml: 2 }}>
                Retry
              </Button>
            </Alert>
          ) : (
            <>
              {viewMode === 'card' ? (
                <Grid container spacing={3}>
                  {filteredOpportunities.map(renderOpportunityCard)}
                </Grid>
              ) : (
                renderTableView()
              )}
            </>
          )}
        </Box>
      </TabPanel>

  {/* My Approvals tab panel removed */}

  <TabPanel value={tabValue} index={1}>
        {/* Analytics & Reports Tab */}
        <AnalyticsReportsTab />
      </TabPanel>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedOpportunity && handleViewDetails(selectedOpportunity)}>
          <ViewIcon sx={{ mr: 1 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={() => selectedOpportunity && handleEditOpportunity(selectedOpportunity)}>
          <EditIcon sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem 
          onClick={() => selectedOpportunity && handleDeleteOpportunity(selectedOpportunity)}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Opportunity Detail Modal */}
      <OpportunityDetailModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        opportunity={selectedOpportunity}
        onUpdate={fetchOpportunities}
      />
    </Box>
  );
};

export default EnhancedSales;
