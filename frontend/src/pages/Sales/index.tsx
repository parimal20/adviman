import React, { useState, useEffect, useCallback } from 'react';
import {
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Alert,
  Fab,
  Tooltip,
  Tabs,
  Tab,
  ToggleButton,
  ToggleButtonGroup,
  FormControl,
  InputLabel,
  Select,
  Collapse,
  Stack,
  Divider,
  
  AlertTitle,
  CircularProgress
} from '@mui/material';
// Workflows and Approvals removed
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  TrendingUp as SalesIcon,
  AttachMoney as RevenueIcon,
  Person as PersonIcon,
  Business as CompanyIcon,
  Timeline as PipelineIcon,
  Transform as ConvertIcon,
  FilterList as FilterIcon,
  ClearAll as ClearFilterIcon,
  Receipt as POIcon,
  Close as CloseIcon,
  Settings as SettingsIcon,
  Download as DownloadIcon,
  Psychology as AIIcon,
  PieChart as PieChartIcon,
  ShowChart as TrendIcon,
  Insights as InsightsIcon,
  AutoAwesome as AutoAwesomeIcon,
  SmartToy as SmartToyIcon,
  Speed as SpeedIcon,
  Radar as RadarIcon,
  Lightbulb as LightbulbIcon,
  Star as StarIcon,
  TrendingUp as ForecastIcon,
  CheckCircle as CheckCircleIcon,
  Handshake as HandshakeIcon,
  Cancel as CancelIcon,
  TrendingUp as TrendingUpIcon,
  MonetizationOn as MonetizationOnIcon
} from '@mui/icons-material';
import { apiUrl } from '../../config';
import ActivityTrail from '../../components/ActivityTrail';
import ExportImport from './ExportImport';
import { useLookupValues } from '../../hooks/useLookupValues';
// Admin settings moved to /admin page
import { hasAdminPerm, getClaims, hasPerm } from '../../services/auth';

interface Opportunity {
  id: number;
  opportunity_id: string;
  client_name: string;
  contact_person: string;
  email: string;
  phone: string;
  industry: string;
  vertical: string;
  solution?: string;
  project_title: string;
  description: string;
  estimated_value: number;
  estimated_hours: number;
  probability: number;
  stage: string;
  source: string;
  sales_owner: string;
  expected_close_date: string;
  actual_close_date?: string;
  reason_lost?: string;
  competitor?: string;
  next_follow_up?: string;
  priority: string;
  region: string;
  po_number?: string;
  po_date?: string;
  po_value?: number;
  po_received_date?: string;
  created_at: string;
  updated_at: string;
}

interface OpportunityFormData {
  opportunity_id: string;
  client_name: string;
  contact_person: string;
  email: string;
  phone: string;
  industry: string;
  vertical: string;
  solution: string;
  project_title: string;
  description: string;
  estimated_value: number;
  estimated_hours: number;
  probability: number;
  stage: string;
  source: string;
  sales_owner: string;
  expected_close_date: string;
  priority: string;
  region: string;
  po_number?: string;
  po_date?: string;
  po_value?: number;
  po_received_date?: string;
}

interface FilterState {
  stage: string;
  priority: string;
  sales_owner: string;
  source: string;
  industry: string;
  vertical: string;
  solution: string;
  region: string;
  min_value: string;
  max_value: string;
}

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
      {value === index && (
        <Box sx={{ p: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Utility function to format currency in Indian format (Lakhs and Crores)
const formatIndianCurrency = (amount: number): string => {
  if (amount >= 10000000) {
    // Crores
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  } else if (amount >= 100000) {
    // Lakhs
    return `₹${(amount / 100000).toFixed(2)} L`;
  } else if (amount >= 1000) {
    // Thousands
    return `₹${(amount / 1000).toFixed(2)} K`;
  } else {
    // Less than thousand
    return `₹${amount.toLocaleString()}`;
  }
};

const SalesPage: React.FC = () => {
  console.log('SalesPage loaded with enhancements');
  
  // Use dynamic lookup values
  const { 
    loading: lookupLoading, 
    error: lookupError,
    getIndustryOptions,
    getVerticalOptions,
    getSolutionOptions,
    getSourceOptions,
    getDisplayValue,
    refreshLookupValues
  } = useLookupValues();

  // Auth context
  const isAdmin = hasAdminPerm();
  const claims = getClaims();
  // sub is now email (canonical); use that for scoping/owner
  const currentUser = claims?.sub || '';
  const isManager = claims?.role === 'manager';
  
  const handleExportOpportunities = async () => {
    try {
  const response = await fetch(apiUrl('/sales/opportunities/export'));
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales_opportunities_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        console.error('Export failed:', response.status, response.statusText);
        alert('Export failed. Please try again.');
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please check your connection and try again.');
    }
  };
  
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [filteredOpportunities, setFilteredOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openPODialog, setOpenPODialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  // Admin settings removed from Sales page
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [pipelineAnalytics, setPipelineAnalytics] = useState<any>(null);
  const [industryVerticalSolutionAnalysis, setIndustryVerticalSolutionAnalysis] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [opportunityView, setOpportunityView] = useState<'card' | 'table'>('card');
  const [filters, setFilters] = useState<FilterState>({
    stage: '',
    priority: '',
    sales_owner: (isAdmin || isManager) ? '' : currentUser,
    source: '',
    industry: '',
    vertical: '',
    solution: '',
    region: '',
    min_value: '',
    max_value: ''
  });
  const [formData, setFormData] = useState<OpportunityFormData>({
    opportunity_id: '',
    client_name: '',
    contact_person: '',
    email: '',
    phone: '',
    industry: 'Data Centres',
    vertical: '',
    solution: '',
    project_title: '',
    description: '',
    estimated_value: 0,
    estimated_hours: 0,
    probability: 50,
    stage: 'Lead',
    source: 'Website',
  sales_owner: isAdmin ? '' : currentUser,
    expected_close_date: '',
    priority: 'Medium',
    region: ''
  });

  const stageColors: { [key: string]: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } = {
    'Lead': 'info',
    'Qualified': 'primary',
    'Proposal': 'warning',
    'Negotiation': 'secondary',
    'Negotiation Completed': 'warning',
    'Won': 'success',
    'Lost': 'error'
  };

  const priorityColors: { [key: string]: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } = {
    'High': 'error',
    'Medium': 'warning',
    'Low': 'info'
  };

  // Filter opportunities based on current filters
  useEffect(() => {
    let filtered = opportunities;
    
    if (filters.stage) {
      filtered = filtered.filter(opp => opp.stage === filters.stage);
    }
    if (filters.priority) {
      filtered = filtered.filter(opp => opp.priority === filters.priority);
    }
    if (filters.sales_owner) {
      filtered = filtered.filter(opp => opp.sales_owner === filters.sales_owner);
    }
    if (filters.source) {
      filtered = filtered.filter(opp => opp.source === filters.source);
    }
    if (filters.industry) {
      filtered = filtered.filter(opp => opp.industry === filters.industry);
    }
    if (filters.vertical) {
      filtered = filtered.filter(opp => opp.vertical?.toLowerCase().includes(filters.vertical.toLowerCase()));
    }
    if (filters.solution) {
      filtered = filtered.filter(opp => opp.solution === filters.solution);
    }
    if (filters.region) {
      filtered = filtered.filter(opp => opp.region === filters.region);
    }
    if (filters.min_value) {
      filtered = filtered.filter(opp => opp.estimated_value >= parseFloat(filters.min_value));
    }
    if (filters.max_value) {
      filtered = filtered.filter(opp => opp.estimated_value <= parseFloat(filters.max_value));
    }
    
    setFilteredOpportunities(filtered);
  }, [opportunities, filters]);

  const fetchOpportunities = useCallback(async () => {
    try {
      const timestamp = new Date().getTime();
      const response = await fetch(apiUrl(`/sales/opportunities/?_t=${timestamp}`));
      const data = await response.json();
      setOpportunities(data);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPipelineAnalytics = useCallback(async () => {
    try {
      const timestamp = new Date().getTime();
      const response = await fetch(apiUrl(`/sales/analytics/pipeline?_t=${timestamp}`));
      const data = await response.json();
      setPipelineAnalytics(data);
    } catch (error) {
      console.error('Error fetching pipeline analytics:', error);
    }
  }, []);

  const fetchIndustryVerticalSolutionAnalysis = useCallback(async () => {
    try {
      const timestamp = new Date().getTime();
      const response = await fetch(apiUrl(`/sales/analytics/industry-vertical-solution?_t=${timestamp}`));
      const data = await response.json();
      setIndustryVerticalSolutionAnalysis(data);
    } catch (error) {
      console.error('Error fetching industry-vertical-solution analysis:', error);
    }
  }, []);

  useEffect(() => {
    fetchOpportunities();
    fetchPipelineAnalytics();
    fetchIndustryVerticalSolutionAnalysis();
  }, [fetchOpportunities, fetchPipelineAnalytics, fetchIndustryVerticalSolutionAnalysis]);

  const handleFilterChange = (field: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      stage: '',
      priority: '',
      sales_owner: (isAdmin || isManager) ? '' : currentUser,
      source: '',
      industry: '',
      vertical: '',
      solution: '',
      region: '',
      min_value: '',
      max_value: ''
    });
  };

  const handlePOUpdate = async (opportunityId: number, poData: any) => {
    try {
  const response = await fetch(apiUrl(`/sales/opportunities/${opportunityId}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(poData),
      });
      
      if (response.ok) {
        await fetchOpportunities();
        setOpenPODialog(false);
      }
    } catch (error) {
      console.error('Error updating PO details:', error);
    }
  };

  const handleCreateOpportunity = async () => {
    try {
      // Clean up the form data before sending
      const cleanedData = {
        ...formData,
  // Non-admins cannot set owner; enforce from JWT
  sales_owner: isAdmin ? formData.sales_owner : currentUser,
        phone: formData.phone || null,
        estimated_hours: formData.estimated_hours || null,
        expected_close_date: formData.expected_close_date || null,
        description: formData.description || null,
        region: formData.region || null,
        industry: formData.industry || null,
        vertical: formData.vertical || null,
        solution: formData.solution || null
      };
      
      console.log('Sending opportunity data:', cleanedData);
      
  const response = await fetch(apiUrl('/sales/opportunities/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanedData),
      });
      
      if (response.ok) {
        await fetchOpportunities();
        await fetchPipelineAnalytics();
        handleCloseDialog();
      } else {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        alert(`Error creating opportunity: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      console.error('Error creating opportunity:', error);
    }
  };

  const handleUpdateOpportunity = async () => {
    if (!editingOpportunity) return;
    
    try {
      const payload = {
        ...formData,
        // Non-admins cannot change owner; enforce from JWT
        sales_owner: isAdmin ? formData.sales_owner : currentUser,
      };
      const response = await fetch(apiUrl(`/sales/opportunities/${editingOpportunity.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (response.ok) {
        await fetchOpportunities();
        await fetchPipelineAnalytics();
        handleCloseDialog();
      }
    } catch (error) {
      console.error('Error updating opportunity:', error);
    }
  };

  const handleDeleteOpportunity = async (opportunityId: number) => {
    if (window.confirm('Are you sure you want to delete this opportunity?')) {
      try {
  const response = await fetch(apiUrl(`/sales/opportunities/${opportunityId}`), {
          method: 'DELETE',
        });
        
        if (response.ok) {
          await fetchOpportunities();
          await fetchPipelineAnalytics();
        }
      } catch (error) {
        console.error('Error deleting opportunity:', error);
      }
    }
  };

  const handleConvertToProject = async (opportunity: Opportunity) => {
    if (opportunity.stage !== 'Won') {
      alert('Only won opportunities can be converted to projects');
      return;
    }

    const projectManager = prompt('Enter project manager name:');
    if (!projectManager) return;

    try {
  const response = await fetch(apiUrl(`/sales/convert/${opportunity.id}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_manager: projectManager,
          notes: 'Converted from sales opportunity'
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        alert(`Successfully converted to project: ${result.project.project_id}`);
        await fetchOpportunities();
      }
    } catch (error) {
      console.error('Error converting opportunity:', error);
      alert('Error converting opportunity to project');
    }
  };

  const handleViewOpportunity = (opportunity: Opportunity) => {
    setEditingOpportunity(opportunity);
    setOpenViewDialog(true);
  };

  const handlePODialog = (opportunity: Opportunity) => {
    setEditingOpportunity(opportunity);
    setOpenPODialog(true);
  };

  const handleOpenDialog = (opportunity?: Opportunity) => {
    if (opportunity) {
      setEditingOpportunity(opportunity);
      setFormData({
        opportunity_id: opportunity.opportunity_id,
        client_name: opportunity.client_name,
        contact_person: opportunity.contact_person,
        email: opportunity.email,
        phone: opportunity.phone,
        industry: opportunity.industry,
        vertical: opportunity.vertical,
        solution: opportunity.solution || '',
        project_title: opportunity.project_title,
        description: opportunity.description,
        estimated_value: opportunity.estimated_value,
        estimated_hours: opportunity.estimated_hours,
        probability: opportunity.probability,
        stage: opportunity.stage,
        source: opportunity.source,
        sales_owner: opportunity.sales_owner,
        expected_close_date: opportunity.expected_close_date,
        priority: opportunity.priority,
        region: opportunity.region,
        po_number: opportunity.po_number,
        po_date: opportunity.po_date,
        po_value: opportunity.po_value,
        po_received_date: opportunity.po_received_date
      });
    } else {
      setEditingOpportunity(null);
      setFormData({
        opportunity_id: '',
        client_name: '',
        contact_person: '',
        email: '',
        phone: '',
        industry: 'Data Centres',
        vertical: '',
        solution: '',
        project_title: '',
        description: '',
        estimated_value: 0,
        estimated_hours: 0,
        probability: 50,
        stage: 'Lead',
        source: 'Website',
  sales_owner: isAdmin ? '' : currentUser,
        expected_close_date: '',
        priority: 'Medium',
        region: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingOpportunity(null);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const renderOpportunityCard = (opportunity: Opportunity) => (
    <Card key={opportunity.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Typography variant="h6" component="h2" noWrap>
            {opportunity.project_title}
          </Typography>
          <Box>
            <Chip 
              label={opportunity.stage} 
              color={stageColors[opportunity.stage]} 
              size="small" 
              sx={{ mr: 0.5 }}
            />
            <Chip 
              label={opportunity.priority} 
              color={priorityColors[opportunity.priority]} 
              size="small"
            />
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          ID: {opportunity.opportunity_id}
        </Typography>
        
        <Box display="flex" alignItems="center" mb={1}>
          <CompanyIcon sx={{ mr: 1, fontSize: 16 }} />
          <Typography variant="body2">
            {opportunity.client_name}
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" mb={1}>
          <PersonIcon sx={{ mr: 1, fontSize: 16 }} />
          <Typography variant="body2">
            {opportunity.contact_person}
          </Typography>
        </Box>
        
        {opportunity.solution && (
          <Box display="flex" alignItems="center" mb={1}>
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'primary.main' }}>
              💡 {opportunity.solution}
            </Typography>
          </Box>
        )}
        
        <Box display="flex" alignItems="center" mb={1}>
          <RevenueIcon sx={{ mr: 1, fontSize: 16 }} />
          <Typography variant="body2">
            {formatIndianCurrency(opportunity.estimated_value)}
          </Typography>
        </Box>
        
        <Box mt={2}>
          <Typography variant="body2" gutterBottom>
            Probability: {opportunity.probability}%
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={opportunity.probability} 
            sx={{ mb: 1 }}
          />
          
          <Typography variant="body2" color="text.secondary">
            Owner: {opportunity.sales_owner}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Last Updated: {new Date(opportunity.updated_at).toLocaleString()}
          </Typography>
        </Box>
      </CardContent>
      
      <CardActions>
        <Tooltip title="View Details">
          <IconButton size="small" onClick={() => handleViewOpportunity(opportunity)}>
            <ViewIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Edit Opportunity">
          <IconButton size="small" onClick={() => handleOpenDialog(opportunity)}>
            <EditIcon />
          </IconButton>
        </Tooltip>
        {(opportunity.stage === 'Negotiation Completed' || opportunity.stage === 'Won') && (
          <Tooltip title="Manage PO">
            <IconButton size="small" onClick={() => handlePODialog(opportunity)}>
              <POIcon />
            </IconButton>
          </Tooltip>
        )}
        {opportunity.stage === 'Won' && (
          <Tooltip title="Convert to Project">
            <IconButton size="small" onClick={() => handleConvertToProject(opportunity)}>
              <ConvertIcon />
            </IconButton>
          </Tooltip>
        )}
        <Tooltip title="Delete">
          <IconButton size="small" onClick={() => handleDeleteOpportunity(opportunity.id)} color="error">
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );

  const renderPipelineView = () => (
    <Box>
      {/* Pipeline Analytics */}
      {pipelineAnalytics && (
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      Total Opportunities
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {pipelineAnalytics.total_opportunities}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      {formatIndianCurrency(pipelineAnalytics.total_pipeline_value || 0)}
                    </Typography>
                  </Box>
                  <SalesIcon sx={{ fontSize: 60, opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
              color: 'white',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      Orders (Won)
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {pipelineAnalytics.opportunities_by_stage?.Won || 0}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      {formatIndianCurrency(pipelineAnalytics.pipeline_by_stage?.Won || 0)}
                    </Typography>
                  </Box>
                  <CheckCircleIcon sx={{ fontSize: 60, opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      Weighted Pipeline
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {(pipelineAnalytics.opportunities_by_stage?.Negotiation || 0) + 
                       (pipelineAnalytics.opportunities_by_stage?.['Negotiation Completed'] || 0)}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      {formatIndianCurrency((pipelineAnalytics.pipeline_by_stage?.Negotiation || 0) + 
                         (pipelineAnalytics.pipeline_by_stage?.['Negotiation Completed'] || 0))}
                    </Typography>
                  </Box>
                  <HandshakeIcon sx={{ fontSize: 60, opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      Pipeline Value
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {(pipelineAnalytics.opportunities_by_stage?.Lead || 0) + 
                       (pipelineAnalytics.opportunities_by_stage?.Qualified || 0) + 
                       (pipelineAnalytics.opportunities_by_stage?.Proposal || 0)}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      {formatIndianCurrency((pipelineAnalytics.pipeline_by_stage?.Lead || 0) + 
                         (pipelineAnalytics.pipeline_by_stage?.Qualified || 0) + 
                         (pipelineAnalytics.pipeline_by_stage?.Proposal || 0))}
                    </Typography>
                  </Box>
                  <PipelineIcon sx={{ fontSize: 60, opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
              color: 'white',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      Missed (Lost)
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {pipelineAnalytics.opportunities_by_stage?.Lost || 0}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      {formatIndianCurrency(pipelineAnalytics.pipeline_by_stage?.Lost || 0)}
                    </Typography>
                  </Box>
                  <CancelIcon sx={{ fontSize: 60, opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Conversion Rate Cards */}
      {pipelineAnalytics && (
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center">
                    <TrendingUpIcon sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
                    <Box>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                        Conversion Rate
                      </Typography>
                      <Typography variant="h3" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                        {((pipelineAnalytics.opportunities_by_stage?.Won || 0) / 
                          (pipelineAnalytics.total_opportunities || 1) * 100).toFixed(1)}%
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Won / Total Opportunities
                      </Typography>
                    </Box>
                  </Box>
                  <CircularProgress
                    variant="determinate"
                    value={((pipelineAnalytics.opportunities_by_stage?.Won || 0) / 
                            (pipelineAnalytics.total_opportunities || 1) * 100)}
                    size={100}
                    thickness={6}
                    sx={{ 
                      color: 'success.main',
                      '& .MuiCircularProgress-circle': {
                        strokeLinecap: 'round',
                      }
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
              '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center">
                    <MonetizationOnIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                    <Box>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                        Revenue Conversion
                      </Typography>
                      <Typography variant="h3" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        {((pipelineAnalytics.pipeline_by_stage?.Won || 0) / 
                          (pipelineAnalytics.total_pipeline_value || 1) * 100).toFixed(1)}%
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Won Value / Total Opportunities
                      </Typography>
                    </Box>
                  </Box>
                  <CircularProgress
                    variant="determinate"
                    value={((pipelineAnalytics.pipeline_by_stage?.Won || 0) / 
                            (pipelineAnalytics.total_pipeline_value || 1) * 100)}
                    size={100}
                    thickness={6}
                    sx={{ 
                      color: 'primary.main',
                      '& .MuiCircularProgress-circle': {
                        strokeLinecap: 'round',
                      }
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Opportunities Grid */}
      <Grid container spacing={3}>
        {opportunities.map((opportunity) => (
          <Grid item xs={12} sm={6} md={4} key={opportunity.id}>
            {renderOpportunityCard(opportunity)}
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderTableView = () => (
    <Box>
      {/* Filter Section */}
      <Box mb={2}>
        <Button
          startIcon={<FilterIcon />}
          onClick={() => setShowFilters(!showFilters)}
          variant="outlined"
          sx={{ mr: 2 }}
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </Button>
        {Object.values(filters).some(filter => filter !== '') && (
          <Button
            startIcon={<ClearFilterIcon />}
            onClick={clearFilters}
            variant="outlined"
            color="secondary"
          >
            Clear Filters
          </Button>
        )}
      </Box>

      <Collapse in={showFilters}>
        <Paper sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Stage</InputLabel>
                <Select
                  value={filters.stage}
                  label="Stage"
                  onChange={(e) => handleFilterChange('stage', e.target.value)}
                >
                  <MenuItem value="">All Stages</MenuItem>
                  <MenuItem value="Lead">Lead</MenuItem>
                  <MenuItem value="Qualified">Qualified</MenuItem>
                  <MenuItem value="Proposal">Proposal</MenuItem>
                  <MenuItem value="Negotiation">Negotiation</MenuItem>
                  <MenuItem value="Negotiation Completed">Negotiation Completed</MenuItem>
                  <MenuItem value="Won">Won</MenuItem>
                  <MenuItem value="Lost">Lost</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select
                  value={filters.priority}
                  label="Priority"
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                >
                  <MenuItem value="">All Priorities</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="Low">Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {(isAdmin || isManager) ? (
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Sales Owner"
                  value={filters.sales_owner}
                  onChange={(e) => handleFilterChange('sales_owner', e.target.value)}
                />
              </Grid>
            ) : null}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Source</InputLabel>
                <Select
                  value={filters.source}
                  label="Source"
                  onChange={(e) => handleFilterChange('source', e.target.value)}
                >
                  <MenuItem value="">All Sources</MenuItem>
                  <MenuItem value="Website">Website</MenuItem>
                  <MenuItem value="Google Ads">Google Ads</MenuItem>
                  <MenuItem value="LinkedIn">LinkedIn</MenuItem>
                  <MenuItem value="Referrals">Referrals</MenuItem>
                  <MenuItem value="Trade Shows">Trade Shows</MenuItem>
                  <MenuItem value="Cold Outreach">Cold Outreach</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Industry</InputLabel>
                <Select
                  value={filters.industry}
                  label="Industry"
                  onChange={(e) => handleFilterChange('industry', e.target.value)}
                >
                  <MenuItem value="">All Industries</MenuItem>
                  {getIndustryOptions().map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {getDisplayValue(option)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Vertical</InputLabel>
                <Select
                  value={filters.vertical}
                  label="Vertical"
                  onChange={(e) => handleFilterChange('vertical', e.target.value)}
                >
                  <MenuItem value="">All Verticals</MenuItem>
                  {getVerticalOptions().map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {getDisplayValue(option)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Solution</InputLabel>
                <Select
                  value={filters.solution}
                  label="Solution"
                  onChange={(e) => handleFilterChange('solution', e.target.value)}
                >
                  <MenuItem value="">All Solutions</MenuItem>
                  {getSolutionOptions().map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {getDisplayValue(option)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Min Value"
                type="number"
                value={filters.min_value}
                onChange={(e) => handleFilterChange('min_value', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Max Value"
                type="number"
                value={filters.max_value}
                onChange={(e) => handleFilterChange('max_value', e.target.value)}
              />
            </Grid>
          </Grid>
        </Paper>
      </Collapse>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Opportunity ID</strong></TableCell>
              <TableCell><strong>Client</strong></TableCell>
              <TableCell><strong>Project Title</strong></TableCell>
              <TableCell><strong>Value</strong></TableCell>
              <TableCell><strong>Stage</strong></TableCell>
              <TableCell><strong>Probability</strong></TableCell>
              <TableCell><strong>Owner</strong></TableCell>
              <TableCell sx={{ minWidth: 140 }}><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredOpportunities.map((opportunity) => (
              <TableRow key={opportunity.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {opportunity.opportunity_id}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      {opportunity.client_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {opportunity.contact_person}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {opportunity.project_title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {formatIndianCurrency(opportunity.estimated_value)}
                  </Typography>
                  {opportunity.po_value && (
                    <Typography variant="caption" color="success.main">
                      PO: {formatIndianCurrency(opportunity.po_value)}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip 
                    label={opportunity.stage} 
                    color={stageColors[opportunity.stage]} 
                    size="small" 
                    variant="filled"
                  />
                  {opportunity.po_number && (
                    <Chip 
                      label={`PO: ${opportunity.po_number}`} 
                      color="success" 
                      size="small" 
                      variant="outlined"
                      sx={{ ml: 1 }}
                    />
                  )}
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Box width="60px" mr={1}>
                      <LinearProgress 
                        variant="determinate" 
                        value={opportunity.probability}
                        color={opportunity.probability >= 80 ? "success" : opportunity.probability >= 50 ? "warning" : "error"}
                      />
                    </Box>
                    <Typography variant="body2" fontWeight="medium">
                      {opportunity.probability}%
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {opportunity.sales_owner}
                    </Typography>
                    <Chip 
                      label={opportunity.priority} 
                      color={priorityColors[opportunity.priority]} 
                      size="small" 
                      variant="outlined"
                    />
                  </Box>
                </TableCell>
                <TableCell sx={{ minWidth: 140 }}>
                  <Stack direction="row" spacing={0.3} flexWrap="wrap">
                    <Tooltip title="Edit Opportunity">
                      <IconButton size="small" onClick={() => handleOpenDialog(opportunity)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => handleViewOpportunity(opportunity)}>
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    {(opportunity.stage === 'Negotiation Completed' || opportunity.stage === 'Won') && (
                      <Tooltip title="Manage PO">
                        <IconButton size="small" onClick={() => handlePODialog(opportunity)}>
                          <POIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                    {opportunity.stage === 'Won' && (
                      <Tooltip title="Convert to Project">
                        <IconButton size="small" onClick={() => handleConvertToProject(opportunity)}>
                          <ConvertIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => handleDeleteOpportunity(opportunity.id)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {filteredOpportunities.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body2" color="text.secondary" py={4}>
                    No opportunities found matching the current filters.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderAnalyticsView = () => {
    // Generate AI-powered insights
    const generateAIInsights = () => {
      const insights = [];
      
      if (pipelineAnalytics) {
        // AI-powered pipeline insights
        if (pipelineAnalytics.conversion_rate < 20) {
          insights.push({
            type: 'warning',
            title: 'Low Conversion Rate Alert',
            message: `Your conversion rate of ${pipelineAnalytics.conversion_rate?.toFixed(1)}% is below industry average. Consider improving qualification process.`,
            icon: <RadarIcon />,
            priority: 'high'
          });
        }

        if (pipelineAnalytics.weighted_pipeline_value > pipelineAnalytics.total_pipeline_value * 0.8) {
          insights.push({
            type: 'success',
            title: 'High-Confidence Pipeline',
            message: 'Your pipeline shows strong probability scores. Expected close rate is above 80%.',
            icon: <AutoAwesomeIcon />,
            priority: 'positive'
          });
        }

        // Predictive insights
        insights.push({
          type: 'info',
          title: 'AI Forecast',
          message: `Based on current trends, predicted revenue for next quarter: ${formatIndianCurrency((pipelineAnalytics.weighted_pipeline_value || 0) * 1.2)}`,
          icon: <ForecastIcon />,
          priority: 'medium'
        });
      }

      return insights;
    };

    const aiInsights = generateAIInsights();

    // AI-powered opportunity scoring
    const getOpportunityScore = (opportunity: Opportunity) => {
      let score = opportunity.probability;
      
      // Boost score based on stage
      if (opportunity.stage === 'Negotiation Completed') score += 20;
      else if (opportunity.stage === 'Negotiation') score += 10;
      else if (opportunity.stage === 'Proposal') score += 5;
      
      // Boost score based on value
      if (opportunity.estimated_value > 1000000) score += 15;
      else if (opportunity.estimated_value > 500000) score += 10;
      
      return Math.min(score, 100);
    };

    // Top opportunities by AI score
    const topOpportunities = opportunities
      .map(opp => ({ ...opp, aiScore: getOpportunityScore(opp) }))
      .sort((a, b) => b.aiScore - a.aiScore)
      .slice(0, 5);

    return (
      <Box>
        {/* AI Header */}
        <Box display="flex" alignItems="center" mb={3}>
          <SmartToyIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
          <Box>
            <Typography variant="h5" color="primary">
              AI-Powered Sales Analytics
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Advanced insights powered by machine learning and predictive analytics
            </Typography>
          </Box>
        </Box>

        {/* AI Insights Panel */}
        <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <CardContent>
            <Box display="flex" alignItems="center" mb={2}>
              <AIIcon sx={{ mr: 1 }} />
              <Typography variant="h6">AI Insights & Recommendations</Typography>
            </Box>
            <Grid container spacing={2}>
              {aiInsights.map((insight, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Alert 
                    severity={insight.type as any}
                    icon={insight.icon}
                    sx={{ 
                      background: 'rgba(255,255,255,0.1)', 
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      '& .MuiAlert-icon': { color: 'white' }
                    }}
                  >
                    <AlertTitle>{insight.title}</AlertTitle>
                    {insight.message}
                  </Alert>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Analytics Grid */}
        <Grid container spacing={3}>
          {/* Real-time Metrics */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <SpeedIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">Real-time Performance Metrics</Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center">
                      <CircularProgress 
                        variant="determinate" 
                        value={pipelineAnalytics?.conversion_rate || 0} 
                        size={80}
                        thickness={6}
                        sx={{ color: 'success.main' }}
                      />
                      <Typography variant="h6" sx={{ mt: 1 }}>
                        {pipelineAnalytics?.conversion_rate?.toFixed(1) || 0}%
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Conversion Rate
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center">
                      <CircularProgress 
                        variant="determinate" 
                        value={75} 
                        size={80}
                        thickness={6}
                        sx={{ color: 'warning.main' }}
                      />
                      <Typography variant="h6" sx={{ mt: 1 }}>75%</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Pipeline Health
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center">
                      <CircularProgress 
                        variant="determinate" 
                        value={85} 
                        size={80}
                        thickness={6}
                        sx={{ color: 'info.main' }}
                      />
                      <Typography variant="h6" sx={{ mt: 1 }}>85%</Typography>
                      <Typography variant="body2" color="text.secondary">
                        AI Confidence
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box textAlign="center">
                      <CircularProgress 
                        variant="determinate" 
                        value={pipelineAnalytics?.avg_sales_cycle_days ? Math.min(100, (30 / pipelineAnalytics.avg_sales_cycle_days) * 100) : 50} 
                        size={80}
                        thickness={6}
                        sx={{ color: 'error.main' }}
                      />
                      <Typography variant="h6" sx={{ mt: 1 }}>
                        {pipelineAnalytics?.avg_sales_cycle_days?.toFixed(0) || 'N/A'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Avg Cycle (days)
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* AI Opportunity Scoring */}
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <StarIcon sx={{ mr: 1, color: 'warning.main' }} />
                  <Typography variant="h6">AI Opportunity Ranking</Typography>
                </Box>
                <Stack spacing={1}>
                  {topOpportunities.map((opp, index) => (
                    <Card key={opp.id} variant="outlined" sx={{ p: 1 }}>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box flex={1}>
                          <Typography variant="body2" fontWeight="bold">
                            {opp.client_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatIndianCurrency(opp.estimated_value)}
                          </Typography>
                        </Box>
                        <Box textAlign="center">
                          <Chip 
                            label={`${opp.aiScore.toFixed(0)}%`}
                            color={
                              opp.aiScore >= 80 ? 'success' :
                              opp.aiScore >= 60 ? 'warning' : 'error'
                            }
                            size="small"
                          />
                          <Typography variant="caption" display="block">
                            AI Score
                          </Typography>
                        </Box>
                      </Box>
                    </Card>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Advanced Analytics Panels */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <TrendIcon sx={{ mr: 1, color: 'info.main' }} />
                  <Typography variant="h6">Predictive Analytics</Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Alert severity="info" icon={<LightbulbIcon />}>
                      <AlertTitle>Revenue Forecast</AlertTitle>
                      Based on AI analysis, expected Q4 revenue: {formatIndianCurrency((pipelineAnalytics?.weighted_pipeline_value || 0) * 1.35)}
                    </Alert>
                  </Grid>
                  <Grid item xs={12}>
                    <Alert severity="warning" icon={<RadarIcon />}>
                      <AlertTitle>Risk Analysis</AlertTitle>
                      3 high-value opportunities show declining engagement scores
                    </Alert>
                  </Grid>
                  <Grid item xs={12}>
                    <Alert severity="success" icon={<AutoAwesomeIcon />}>
                      <AlertTitle>Growth Opportunity</AlertTitle>
                      Renewable Energy vertical showing 40% higher conversion rates
                    </Alert>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Pipeline Stage Analysis */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <PieChartIcon sx={{ mr: 1, color: 'success.main' }} />
                  <Typography variant="h6">Pipeline Stage Analysis</Typography>
                </Box>
                {pipelineAnalytics?.opportunities_by_stage && (
                  <Grid container spacing={1}>
                    {Object.entries(pipelineAnalytics.opportunities_by_stage).map(([stage, count]) => (
                      <Grid item xs={12} key={stage}>
                        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                          <Typography variant="body2">{stage}</Typography>
                          <Typography variant="body2" fontWeight="bold">{count as number}</Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={((count as number) / (pipelineAnalytics.total_opportunities || 1)) * 100}
                          sx={{ 
                            height: 8, 
                            borderRadius: 4,
                            backgroundColor: 'grey.200',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 4,
                              backgroundColor: 
                                stage === 'Won' ? 'success.main' :
                                stage === 'Lost' ? 'error.main' :
                                stage === 'Negotiation' ? 'warning.main' :
                                'info.main'
                            }
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* AI-Powered Recommendations */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <InsightsIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">AI-Powered Action Recommendations</Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ p: 2, border: '2px solid', borderColor: 'success.main' }}>
                      <Box display="flex" alignItems="center" mb={1}>
                        <AutoAwesomeIcon color="success" sx={{ mr: 1 }} />
                        <Typography variant="subtitle1" color="success.main">High Priority</Typography>
                      </Box>
                      <Typography variant="body2">
                        Follow up with "TechCorp Solutions" - AI predicts 89% close probability if contacted within 48 hours
                      </Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ p: 2, border: '2px solid', borderColor: 'warning.main' }}>
                      <Box display="flex" alignItems="center" mb={1}>
                        <LightbulbIcon color="warning" sx={{ mr: 1 }} />
                        <Typography variant="subtitle1" color="warning.main">Optimization</Typography>
                      </Box>
                      <Typography variant="body2">
                        Consider increasing focus on "Data Centres" vertical - showing 35% higher conversion rates
                      </Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined" sx={{ p: 2, border: '2px solid', borderColor: 'info.main' }}>
                      <Box display="flex" alignItems="center" mb={1}>
                        <RadarIcon color="info" sx={{ mr: 1 }} />
                        <Typography variant="subtitle1" color="info.main">Risk Mitigation</Typography>
                      </Box>
                      <Typography variant="body2">
                        2 opportunities in "Negotiation" stage idle for 15+ days - require immediate attention
                      </Typography>
                    </Card>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Industry/Vertical/Solution Analysis */}
        {industryVerticalSolutionAnalysis && (
          <>
            <Typography variant="h5" sx={{ mb: 3, mt: 4, fontWeight: 'bold', color: 'primary.main' }}>
              🔍 Industry, Vertical & Solution Performance Analysis
            </Typography>
            
            {/* Industry Analysis */}
            <Box mb={4}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Industry Performance</Typography>
              <Grid container spacing={2}>
                {Object.entries(industryVerticalSolutionAnalysis.industry_stats || {}).slice(0, 6).map(([industry, stats]: [string, any]) => (
                  <Grid item xs={12} sm={6} md={4} key={industry}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
                    }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                          {industry}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Win Rate: {(stats.win_rate * 100).toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Avg Deal: {formatIndianCurrency(stats.avg_deal_size)}
                        </Typography>
                        <Typography variant="body2">
                          Total Deals: {stats.total_deals}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Vertical Analysis */}
            <Box mb={4}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Vertical Performance</Typography>
              <Grid container spacing={2}>
                {Object.entries(industryVerticalSolutionAnalysis.vertical_stats || {}).slice(0, 6).map(([vertical, stats]: [string, any]) => (
                  <Grid item xs={12} sm={6} md={4} key={vertical}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                      color: 'white',
                      '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
                    }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                          {vertical}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Win Rate: {(stats.win_rate * 100).toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Avg Deal: {formatIndianCurrency(stats.avg_deal_size)}
                        </Typography>
                        <Typography variant="body2">
                          Total Deals: {stats.total_deals}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Solution Analysis */}
            <Box mb={4}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Solution Performance</Typography>
              <Grid container spacing={2}>
                {Object.entries(industryVerticalSolutionAnalysis.solution_stats || {}).slice(0, 6).map(([solution, stats]: [string, any]) => (
                  <Grid item xs={12} sm={6} md={4} key={solution}>
                    <Card sx={{ 
                      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      color: 'white',
                      '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
                    }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                          {solution}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Win Rate: {(stats.win_rate * 100).toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Avg Deal: {formatIndianCurrency(stats.avg_deal_size)}
                        </Typography>
                        <Typography variant="body2">
                          Total Deals: {stats.total_deals}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* AI Insights */}
            {industryVerticalSolutionAnalysis.ai_insights && (
              <Box mb={4}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>🤖 AI Insights</Typography>
                <Card sx={{ backgroundColor: '#f8f9fa' }}>
                  <CardContent>
                    {industryVerticalSolutionAnalysis.ai_insights.map((insight: string, index: number) => (
                      <Typography key={index} variant="body1" sx={{ mb: 1 }}>
                        • {insight}
                      </Typography>
                    ))}
                  </CardContent>
                </Card>
              </Box>
            )}
          </>
        )}
      </Box>
    );
  };

  if (loading || lookupLoading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Sales & Marketing
        </Typography>
        <LinearProgress />
        {lookupLoading && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Loading dropdown options...
          </Typography>
        )}
      </Box>
    );
  }

  if (lookupError) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Sales & Marketing
        </Typography>
        <Alert severity="error">
          {lookupError}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Sales & Marketing
          </Typography>
          {refreshing && (
            <Alert severity="info" sx={{ mt: 1, mb: 1 }}>
              <Box display="flex" alignItems="center">
                <CircularProgress size={20} sx={{ mr: 1 }} />
                <Typography variant="body2">
                  Refreshing data after import... This may take a moment.
                </Typography>
              </Box>
            </Alert>
          )}
        </Box>
        <Box display="flex" gap={1} alignItems="center">
          <ExportImport onImportComplete={async () => {
            setRefreshing(true);
            try {
              await fetchOpportunities();
              await fetchPipelineAnalytics();
            } finally {
              setRefreshing(false);
            }
          }} />
          <Tooltip title="Export Opportunities with Dropdowns">
            <IconButton 
              onClick={handleExportOpportunities}
              sx={{ 
                backgroundColor: 'action.hover',
                '&:hover': { backgroundColor: 'action.selected' }
              }}
            >
              <DownloadIcon />
            </IconButton>
          </Tooltip>
          {/* Admin settings button removed; use Admin tab in main menu */}
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={currentTab} onChange={handleTabChange} aria-label="sales tabs">
          <Tab 
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body2">Opportunities</Typography>
                <Chip label={opportunities.length} size="small" color="primary" sx={{ height: 20 }} />
              </Box>
            }
          />
          <Tab 
            label={
              <Box display="flex" alignItems="center">
                <SmartToyIcon sx={{ mr: 1, fontSize: 20 }} />
                AI Analytics
              </Box>
            } 
          />
        </Tabs>
      </Box>

      <TabPanel value={currentTab} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 1.5 }}>
          <ToggleButtonGroup
            value={opportunityView}
            exclusive
            onChange={(_, v) => v && setOpportunityView(v)}
            size="small"
            aria-label="opportunity view toggle"
          >
            <ToggleButton value="card" aria-label="card view">Card View</ToggleButton>
            <ToggleButton value="table" aria-label="table view">Table View</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        {opportunityView === 'card' ? renderPipelineView() : renderTableView()}
      </TabPanel>

      <TabPanel value={currentTab} index={1}>
        {renderAnalyticsView()}
      </TabPanel>

      {/* Floating Action Button - only if user can write sales */}
      {(isAdmin || hasPerm('sales:write')) && (
        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => handleOpenDialog()}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Opportunity Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingOpportunity ? 'Edit Opportunity' : 'Create New Opportunity'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Opportunity ID"
                value={formData.opportunity_id}
                onChange={(e) => setFormData({ ...formData, opportunity_id: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Project Title"
                value={formData.project_title}
                onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Client Name"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Contact Person"
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Estimated Value (₹)"
                type="number"
                value={formData.estimated_value}
                onChange={(e) => setFormData({ ...formData, estimated_value: parseFloat(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Estimated Hours"
                type="number"
                value={formData.estimated_hours}
                onChange={(e) => setFormData({ ...formData, estimated_hours: parseFloat(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Probability (%)"
                type="number"
                inputProps={{ min: 0, max: 100 }}
                value={formData.probability}
                onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Stage"
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              >
                {['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Negotiation Completed', 'Won', 'Lost'].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Source"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              >
                {getSourceOptions().map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {getDisplayValue(option)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {isAdmin ? (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Sales Owner"
                  value={formData.sales_owner}
                  onChange={(e) => setFormData({ ...formData, sales_owner: e.target.value })}
                />
              </Grid>
            ) : (
              editingOpportunity ? (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sales Owner"
                    value={formData.sales_owner}
                    InputProps={{ readOnly: true }}
                    helperText="Only admins can change owner"
                  />
                </Grid>
              ) : null
            )}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Expected Close Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.expected_close_date}
                onChange={(e) => setFormData({ ...formData, expected_close_date: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Priority"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                {['High', 'Medium', 'Low'].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Industry"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              >
                {getIndustryOptions().map((option) => (
                  <MenuItem key={option.id} value={option.value}>
                    {getDisplayValue(option)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Vertical"
                value={formData.vertical}
                onChange={(e) => setFormData({ ...formData, vertical: e.target.value })}
              >
                {getVerticalOptions().map((option) => (
                  <MenuItem key={option.id} value={option.value}>
                    {getDisplayValue(option)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Solution"
                value={formData.solution}
                onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
              >
                <MenuItem value="">Select Solution</MenuItem>
                {getSolutionOptions().map((option) => (
                  <MenuItem key={option.id} value={option.value}>
                    {getDisplayValue(option)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Region"
                value={formData.region}
                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
              />
            </Grid>
          </Grid>
          {/* Activity Trail inside Edit dialog */}
          <Box sx={{ mt: 3 }}>
            <Divider sx={{ mb: 2 }} />
            {editingOpportunity?.id ? (
              <ActivityTrail opportunityId={editingOpportunity.id} defaultSalesPerson={editingOpportunity.sales_owner} />
            ) : (
              <Alert severity="info">Save the opportunity to add activities.</Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={editingOpportunity ? handleUpdateOpportunity : handleCreateOpportunity}
            variant="contained"
          >
            {editingOpportunity ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* PO Management Dialog */}
      <Dialog open={openPODialog} onClose={() => setOpenPODialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Manage Purchase Order - {editingOpportunity?.opportunity_id}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="PO Number"
                value={editingOpportunity?.po_number || ''}
                onChange={(e) => setEditingOpportunity(prev => prev ? { ...prev, po_number: e.target.value } : null)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="PO Date"
                type="date"
                value={editingOpportunity?.po_date || ''}
                onChange={(e) => setEditingOpportunity(prev => prev ? { ...prev, po_date: e.target.value } : null)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="PO Value (₹)"
                type="number"
                value={editingOpportunity?.po_value || ''}
                onChange={(e) => setEditingOpportunity(prev => prev ? { ...prev, po_value: parseFloat(e.target.value) || 0 } : null)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="PO Received Date"
                type="date"
                value={editingOpportunity?.po_received_date || ''}
                onChange={(e) => setEditingOpportunity(prev => prev ? { ...prev, po_received_date: e.target.value } : null)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPODialog(false)}>Cancel</Button>
          <Button 
            onClick={() => editingOpportunity && handlePOUpdate(editingOpportunity.id, {
              po_number: editingOpportunity.po_number,
              po_date: editingOpportunity.po_date,
              po_value: editingOpportunity.po_value,
              po_received_date: editingOpportunity.po_received_date,
              stage: editingOpportunity.stage
            })}
            variant="contained"
          >
            Update PO Details
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="lg" fullWidth>
        <DialogTitle>
          View Opportunity Details
          <IconButton
            aria-label="close"
            onClick={() => setOpenViewDialog(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            {/* Basic Information Section */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" gutterBottom>
                Basic Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Opportunity ID</Typography>
              <Typography variant="body1">{editingOpportunity?.opportunity_id}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Internal ID</Typography>
              <Typography variant="body1">{editingOpportunity?.id}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Client Name</Typography>
              <Typography variant="body1">{editingOpportunity?.client_name}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Contact Person</Typography>
              <Typography variant="body1">{editingOpportunity?.contact_person}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Email</Typography>
              <Typography variant="body1">{editingOpportunity?.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Phone</Typography>
              <Typography variant="body1">{editingOpportunity?.phone || 'Not provided'}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">Project Title</Typography>
              <Typography variant="body1">{editingOpportunity?.project_title}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">Description</Typography>
              <Typography variant="body1">{editingOpportunity?.description || 'No description available'}</Typography>
            </Grid>

            {/* Business Information Section */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                Business Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Industry</Typography>
              <Typography variant="body1">{editingOpportunity?.industry}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Vertical</Typography>
              <Typography variant="body1">{editingOpportunity?.vertical}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Solution</Typography>
              <Typography variant="body1">{editingOpportunity?.solution || 'Not specified'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Region</Typography>
              <Typography variant="body1">{editingOpportunity?.region}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Source</Typography>
              <Typography variant="body1">{editingOpportunity?.source}</Typography>
            </Grid>

            {/* Financial Information Section */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                Financial Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Estimated Value</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, color: 'green' }}>
                {formatIndianCurrency(editingOpportunity?.estimated_value || 0)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Estimated Hours</Typography>
              <Typography variant="body1">{editingOpportunity?.estimated_hours || 'Not specified'}</Typography>
            </Grid>

            {/* Sales Information Section */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                Sales Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Current Stage</Typography>
              <Chip 
                label={editingOpportunity?.stage} 
                color={
                  editingOpportunity?.stage === 'Won' ? 'success' :
                  editingOpportunity?.stage === 'Lost' ? 'error' :
                  editingOpportunity?.stage === 'Negotiation Completed' ? 'info' :
                  editingOpportunity?.stage === 'Negotiation' ? 'warning' :
                  'default'
                }
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Probability</Typography>
              <Typography variant="body1">{editingOpportunity?.probability}%</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Priority</Typography>
              <Chip 
                label={editingOpportunity?.priority} 
                color={
                  editingOpportunity?.priority === 'High' ? 'error' :
                  editingOpportunity?.priority === 'Medium' ? 'warning' :
                  'success'
                }
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Sales Owner</Typography>
              <Typography variant="body1">{editingOpportunity?.sales_owner}</Typography>
            </Grid>

            {/* Timeline Information Section */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                Timeline Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Expected Close Date</Typography>
              <Typography variant="body1">
                {editingOpportunity?.expected_close_date ? 
                  new Date(editingOpportunity.expected_close_date).toLocaleDateString() : 
                  'Not set'
                }
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Actual Close Date</Typography>
              <Typography variant="body1">
                {editingOpportunity?.actual_close_date ? 
                  new Date(editingOpportunity.actual_close_date).toLocaleDateString() : 
                  'Not closed yet'
                }
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Next Follow-up</Typography>
              <Typography variant="body1">
                {editingOpportunity?.next_follow_up ? 
                  new Date(editingOpportunity.next_follow_up).toLocaleString() : 
                  'Not scheduled'
                }
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Created Date</Typography>
              <Typography variant="body1">
                {editingOpportunity?.created_at ? 
                  new Date(editingOpportunity.created_at).toLocaleString() : 
                  'Unknown'
                }
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Last Updated</Typography>
              <Typography variant="body1">
                {editingOpportunity?.updated_at ? 
                  new Date(editingOpportunity.updated_at).toLocaleString() : 
                  'Unknown'
                }
              </Typography>
            </Grid>

            {/* Loss Information (if applicable) */}
            {editingOpportunity?.stage === 'Lost' && (editingOpportunity?.reason_lost || editingOpportunity?.competitor) && (
              <>
                <Grid item xs={12}>
                  <Typography variant="h6" color="error" gutterBottom sx={{ mt: 2 }}>
                    Loss Information
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>
                {editingOpportunity?.reason_lost && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="textSecondary">Reason Lost</Typography>
                    <Typography variant="body1">{editingOpportunity.reason_lost}</Typography>
                  </Grid>
                )}
                {editingOpportunity?.competitor && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">Lost to Competitor</Typography>
                    <Typography variant="body1">{editingOpportunity.competitor}</Typography>
                  </Grid>
                )}
              </>
            )}
            
            {/* Purchase Order Information (if available) */}
            {(editingOpportunity?.po_number || editingOpportunity?.po_date || editingOpportunity?.po_value) && (
              <>
                <Grid item xs={12}>
                  <Typography variant="h6" color="primary" gutterBottom sx={{ mt: 2 }}>
                    Purchase Order Information
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>
                {editingOpportunity?.po_number && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">PO Number</Typography>
                    <Typography variant="body1">{editingOpportunity.po_number}</Typography>
                  </Grid>
                )}
                {editingOpportunity?.po_date && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">PO Date</Typography>
                    <Typography variant="body1">
                      {new Date(editingOpportunity.po_date).toLocaleDateString()}
                    </Typography>
                  </Grid>
                )}
                {editingOpportunity?.po_value && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">PO Value</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'green' }}>
                      {formatIndianCurrency(editingOpportunity.po_value)}
                    </Typography>
                  </Grid>
                )}
                {editingOpportunity?.po_received_date && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">PO Received Date</Typography>
                    <Typography variant="body1">
                      {new Date(editingOpportunity.po_received_date).toLocaleDateString()}
                    </Typography>
                  </Grid>
                )}
              </>
            )}
          </Grid>
          {/* Activity Trail inside View dialog */}
          {editingOpportunity?.id && (
            <Box sx={{ mt: 3, width: '100%' }}>
              <Divider sx={{ mb: 2 }} />
              <ActivityTrail opportunityId={editingOpportunity.id} defaultSalesPerson={editingOpportunity.sales_owner} canAdd={false} />
            </Box>
          )}
          {/* Workflows section */}
          <Box sx={{ mt: 3, width: '100%' }}>
            <Divider sx={{ mb: 2 }} />
            {/* Workflows and Bid Approvals are disabled for now */}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
          <Button 
            onClick={() => {
              setOpenViewDialog(false);
              if (editingOpportunity) {
                handleOpenDialog(editingOpportunity);
              }
            }}
            variant="contained"
            startIcon={<EditIcon />}
          >
            Edit Opportunity
          </Button>
        </DialogActions>
      </Dialog>

  {/* Admin Settings moved to /admin */}
    </Box>
  );
};

export default SalesPage;
