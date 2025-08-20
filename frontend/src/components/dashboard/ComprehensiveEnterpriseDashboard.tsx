import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Dashboard,
  People,
  Assignment,
  TrendingUp,
  AttachMoney,
  Business,
  Work,
  Flight,
  Analytics,
  GetApp,
  Add,
  Refresh,
  ExpandMore,
  Edit,
  Visibility,
  CheckCircle,
  Schedule,
  Warning,
  Error
} from '@mui/icons-material';
import { 
  apiService, 
  SalesOpportunity, 
  HrmsEmployee, 
  FinanceRecord, 
  Project, 
  TravelRequest 
} from '../../services/apiService';

interface DashboardData {
  sales: SalesOpportunity[];
  employees: HrmsEmployee[];
  finance: FinanceRecord[];
  projects: Project[];
  travel: TravelRequest[];
}

const ComprehensiveEnterpriseDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData>({
    sales: [],
    employees: [],
    finance: [],
    projects: [],
    travel: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModule, setSelectedModule] = useState('overview');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState('');

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching all enterprise data...');
      
      // Fetch data from all modules
      const [salesData, employeesData, financeData, projectsData, travelData] = await Promise.allSettled([
        apiService.getSalesOpportunities(),
        apiService.getHrmsEmployees(),
        apiService.getFinanceRecords(),
        apiService.getProjects(),
        apiService.getTravelRequests()
      ]);

      const newData: DashboardData = {
        sales: salesData.status === 'fulfilled' ? salesData.value : [],
        employees: employeesData.status === 'fulfilled' ? employeesData.value : [],
        finance: financeData.status === 'fulfilled' ? financeData.value : [],
        projects: projectsData.status === 'fulfilled' ? projectsData.value : [],
        travel: travelData.status === 'fulfilled' ? travelData.value : []
      };

      setData(newData);
      
      // Log any errors
      [salesData, employeesData, financeData, projectsData, travelData].forEach((result, index) => {
        if (result.status === 'rejected') {
          const modules = ['sales', 'employees', 'finance', 'projects', 'travel'];
          console.error(`Failed to fetch ${modules[index]}:`, result.reason);
        }
      });
      
    } catch (err) {
      setError(`Failed to fetch data: ${err}`);
      console.error('Data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Calculate summary metrics
  const metrics = {
    totalRevenue: data.sales.reduce((sum, opp) => sum + (opp.estimated_value || 0), 0),
    activeOpportunities: data.sales.filter(opp => opp.stage !== 'Closed Won' && opp.stage !== 'Closed Lost').length,
    totalEmployees: data.employees.length,
    activeEmployees: data.employees.filter(emp => emp.status === 'Active').length,
    totalProjects: data.projects.length,
    activeProjects: data.projects.filter(proj => proj.status === 'Active' || proj.status === 'In Progress').length,
    pendingTravelRequests: data.travel.filter(travel => travel.status === 'Pending').length,
    totalFinanceAmount: data.finance.reduce((sum, fin) => sum + (fin.amount || 0), 0)
  };

  const handleExport = async (module: string) => {
    try {
      let blob: Blob;
      let filename: string;
      
      switch (module) {
        case 'sales':
          blob = await apiService.exportSalesData();
          filename = 'sales_opportunities.xlsx';
          break;
        case 'hrms':
          blob = await apiService.exportHrmsData();
          filename = 'employees.xlsx';
          break;
        case 'finance':
          blob = await apiService.exportFinanceData();
          filename = 'finance_records.xlsx';
          break;
        case 'projects':
          blob = await apiService.exportProjectData();
          filename = 'projects.xlsx';
          break;
        default:
          return;
      }
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'in progress':
      case 'completed':
      case 'closed won':
        return 'success';
      case 'pending':
      case 'lead':
      case 'qualified':
        return 'warning';
      case 'inactive':
      case 'cancelled':
      case 'closed lost':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading Enterprise Data...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Enterprise Management Dashboard
        </Typography>
        <Box>
          <Button 
            variant="outlined" 
            startIcon={<Refresh />}
            onClick={fetchAllData}
            sx={{ mr: 2 }}
          >
            Refresh All Data
          </Button>
          <Button 
            variant="contained" 
            startIcon={<Add />}
            onClick={() => setCreateDialogOpen(true)}
          >
            Quick Add
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Some data could not be loaded: {error}
        </Alert>
      )}

      {/* Summary Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <AttachMoney color="primary" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Total Pipeline Value
                  </Typography>
                  <Typography variant="h5">
                    ${metrics.totalRevenue.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {metrics.activeOpportunities} active opportunities
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <People color="success" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Total Employees
                  </Typography>
                  <Typography variant="h5">
                    {metrics.totalEmployees}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {metrics.activeEmployees} active
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Assignment color="info" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Total Projects
                  </Typography>
                  <Typography variant="h5">
                    {metrics.totalProjects}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {metrics.activeProjects} active
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Flight color="warning" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography color="textSecondary" variant="body2">
                    Pending Travel
                  </Typography>
                  <Typography variant="h5">
                    {metrics.pendingTravelRequests}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    requests pending
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Module Navigation */}
      <Box sx={{ mb: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Module Access
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap">
              {[
                { key: 'overview', label: 'Overview', icon: <Dashboard /> },
                { key: 'sales', label: 'Sales Pipeline', icon: <TrendingUp /> },
                { key: 'hrms', label: 'Employee Management', icon: <People /> },
                { key: 'projects', label: 'Project Management', icon: <Assignment /> },
                { key: 'finance', label: 'Finance Records', icon: <AttachMoney /> },
                { key: 'travel', label: 'Travel Requests', icon: <Flight /> }
              ].map((module) => (
                <Button
                  key={module.key}
                  variant={selectedModule === module.key ? 'contained' : 'outlined'}
                  startIcon={module.icon}
                  onClick={() => setSelectedModule(module.key)}
                  size="small"
                >
                  {module.label}
                </Button>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Module-Specific Content */}
      {selectedModule === 'overview' && (
        <Grid container spacing={3}>
          {/* Sales Overview */}
          <Grid item xs={12} lg={6}>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">
                  <TrendingUp sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Sales Pipeline ({data.sales.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Opportunity</TableCell>
                        <TableCell>Client</TableCell>
                        <TableCell>Value</TableCell>
                        <TableCell>Stage</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.sales.slice(0, 5).map((opp) => (
                        <TableRow key={opp.id}>
                          <TableCell>{opp.opportunity_id}</TableCell>
                          <TableCell>{opp.client_name}</TableCell>
                          <TableCell>${opp.estimated_value.toLocaleString()}</TableCell>
                          <TableCell>
                            <Chip label={opp.stage} color={getStatusColor(opp.stage)} size="small" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ mt: 2, textAlign: 'right' }}>
                  <Button size="small" onClick={() => handleExport('sales')}>
                    <GetApp sx={{ mr: 1 }} /> Export
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* HRMS Overview */}
          <Grid item xs={12} lg={6}>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">
                  <People sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Employee Management ({data.employees.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee ID</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Department</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.employees.slice(0, 5).map((emp) => (
                        <TableRow key={emp.id}>
                          <TableCell>{emp.employee_id}</TableCell>
                          <TableCell>{emp.first_name} {emp.last_name}</TableCell>
                          <TableCell>{emp.department}</TableCell>
                          <TableCell>
                            <Chip label={emp.status} color={getStatusColor(emp.status)} size="small" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ mt: 2, textAlign: 'right' }}>
                  <Button size="small" onClick={() => handleExport('hrms')}>
                    <GetApp sx={{ mr: 1 }} /> Export
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Projects Overview */}
          <Grid item xs={12} lg={6}>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">
                  <Assignment sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Project Management ({data.projects.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Project ID</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Client</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.projects.slice(0, 5).map((proj) => (
                        <TableRow key={proj.id}>
                          <TableCell>{proj.project_id}</TableCell>
                          <TableCell>{proj.name}</TableCell>
                          <TableCell>{proj.client_name}</TableCell>
                          <TableCell>
                            <Chip label={proj.status} color={getStatusColor(proj.status)} size="small" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ mt: 2, textAlign: 'right' }}>
                  <Button size="small" onClick={() => handleExport('projects')}>
                    <GetApp sx={{ mr: 1 }} /> Export
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Grid>

          {/* Finance Overview */}
          <Grid item xs={12} lg={6}>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">
                  <AttachMoney sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Finance Records ({data.finance.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Transaction ID</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.finance.slice(0, 5).map((fin) => (
                        <TableRow key={fin.id}>
                          <TableCell>{fin.transaction_id}</TableCell>
                          <TableCell>{fin.transaction_type}</TableCell>
                          <TableCell>${fin.amount.toLocaleString()}</TableCell>
                          <TableCell>
                            <Chip label={fin.status} color={getStatusColor(fin.status)} size="small" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ mt: 2, textAlign: 'right' }}>
                  <Button size="small" onClick={() => handleExport('finance')}>
                    <GetApp sx={{ mr: 1 }} /> Export
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Grid>
        </Grid>
      )}

      {/* Detailed views for each module */}
      {selectedModule === 'sales' && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Sales Opportunities - Detailed View
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Opportunity ID</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell>Project Title</TableCell>
                    <TableCell>Value</TableCell>
                    <TableCell>Stage</TableCell>
                    <TableCell>Sales Owner</TableCell>
                    <TableCell>Probability</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.sales.map((opp) => (
                    <TableRow key={opp.id}>
                      <TableCell>{opp.opportunity_id}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{opp.client_name}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {opp.contact_person}
                        </Typography>
                      </TableCell>
                      <TableCell>{opp.project_title}</TableCell>
                      <TableCell>${opp.estimated_value.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip label={opp.stage} color={getStatusColor(opp.stage)} size="small" />
                      </TableCell>
                      <TableCell>{opp.sales_owner}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <LinearProgress 
                            variant="determinate" 
                            value={opp.probability} 
                            sx={{ width: 50, mr: 1 }}
                          />
                          {opp.probability}%
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Tooltip title="View Details">
                          <IconButton size="small">
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton size="small">
                            <Edit />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Data Summary Card */}
      <Box sx={{ mt: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Data Summary & System Status
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center">
                  <CheckCircle color="success" sx={{ fontSize: 40 }} />
                  <Typography variant="h6">{data.sales.length}</Typography>
                  <Typography variant="body2">Sales Records</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center">
                  <CheckCircle color="success" sx={{ fontSize: 40 }} />
                  <Typography variant="h6">{data.employees.length}</Typography>
                  <Typography variant="body2">Employee Records</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center">
                  <CheckCircle color="success" sx={{ fontSize: 40 }} />
                  <Typography variant="h6">{data.projects.length}</Typography>
                  <Typography variant="body2">Project Records</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center">
                  <CheckCircle color="success" sx={{ fontSize: 40 }} />
                  <Typography variant="h6">{data.finance.length}</Typography>
                  <Typography variant="body2">Finance Records</Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default ComprehensiveEnterpriseDashboard;
