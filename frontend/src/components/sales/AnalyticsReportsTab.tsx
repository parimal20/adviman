import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Stack,
  Chip,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  MonetizationOn,
  Business,
  People,
  Assignment,
  Timer,
  CheckCircle,
  Warning,
  Schedule,
  Analytics,
  Assessment,
  PieChart,
  BarChart,
  Download,
  Print,
  Share,
  Refresh,
  FilterList,
  DateRange,
  Person,
  Group,
  AccountBalance,
  Speed,
  Stars,
  LocalFireDepartment as HotIcon,
  AcUnit as ColdIcon,
  Opacity as WarmIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart as RechartsBarChart,
  Bar,
  AreaChart,
  Area
} from 'recharts';

interface DashboardData {
  totalOpportunities: number;
  totalValue: number;
  winRate: number;
  averageDealSize: number;
  activitiesThisMonth: number;
  proposalsSent: number;
  trendData: Array<{
    month: string;
    opportunities: number;
    value: number;
    winRate: number;
  }>;
  pipelineByStage: Array<{
    stage: string;
    count: number;
    value: number;
    color: string;
  }>;
  topPerformers: Array<{
    name: string;
    avatar: string;
    deals: number;
    value: number;
    winRate: number;
  }>;
  opportunityHealth: Array<{
    health: string;
    count: number;
    percentage: number;
    color: string;
  }>;
  recentActivities: Array<{
    id: number;
    type: string;
    title: string;
    opportunity: string;
    user: string;
    timestamp: string;
    status: string;
  }>;
}

const AnalyticsReportsTab: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [timeRange, setTimeRange] = useState('3months');
  const [reportType, setReportType] = useState('overview');
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API calls
      const mockData: DashboardData = {
        totalOpportunities: 127,
        totalValue: 24850000,
        winRate: 42.5,
        averageDealSize: 195670,
        activitiesThisMonth: 348,
        proposalsSent: 23,
        trendData: [
          { month: 'May', opportunities: 45, value: 8200000, winRate: 38 },
          { month: 'Jun', opportunities: 52, value: 9100000, winRate: 41 },
          { month: 'Jul', opportunities: 67, value: 12300000, winRate: 45 },
          { month: 'Aug', opportunities: 73, value: 15400000, winRate: 42 },
        ],
        pipelineByStage: [
          { stage: 'Qualification', count: 32, value: 6200000, color: '#8884d8' },
          { stage: 'Proposal', count: 28, value: 8900000, color: '#82ca9d' },
          { stage: 'Negotiation', count: 15, value: 7300000, color: '#ffc658' },
          { stage: 'Closed Won', count: 52, value: 12450000, color: '#ff7c7c' },
        ],
        topPerformers: [
          { name: 'Apurv Patel', avatar: 'AP', deals: 18, value: 4200000, winRate: 72 },
          { name: 'Vidhyanand Sharma', avatar: 'VS', deals: 15, value: 3800000, winRate: 68 },
          { name: 'Nikunj Shah', avatar: 'NS', deals: 12, value: 2900000, winRate: 58 },
          { name: 'Ravi Kumar', avatar: 'RK', deals: 9, value: 2100000, winRate: 55 },
        ],
        opportunityHealth: [
          { health: 'Hot', count: 23, percentage: 18, color: '#ff4444' },
          { health: 'Warm', count: 67, percentage: 53, color: '#ffaa00' },
          { health: 'Cold', count: 37, percentage: 29, color: '#4488ff' },
        ],
        recentActivities: [
          {
            id: 1,
            type: 'proposal',
            title: 'Proposal sent for Indorama Nigeria EDMS',
            opportunity: 'Indorama Nigeria EDMS Frequency Based Load Shedding',
            user: 'Apurv Patel',
            timestamp: '2025-08-10T14:30:00Z',
            status: 'pending'
          },
          {
            id: 2,
            type: 'meeting',
            title: 'Technical discussion with ACME Solar',
            opportunity: 'ACME Solar PV PPC',
            user: 'Vidhyanand Sharma',
            timestamp: '2025-08-10T11:15:00Z',
            status: 'completed'
          },
          {
            id: 3,
            type: 'approval',
            title: 'Discount approval for HPL Haldia',
            opportunity: 'HPL Haldia SS22 Phenol SAS and ECMS Engineering',
            user: 'Nikunj Shah',
            timestamp: '2025-08-09T16:45:00Z',
            status: 'approved'
          }
        ]
      };
      
      setDashboardData(mockData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: string) => {
    console.log(`Exporting report in ${format} format`);
    setExportDialogOpen(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getHealthIcon = (health: string) => {
    switch (health.toLowerCase()) {
      case 'hot': return <HotIcon sx={{ color: '#ff4444' }} />;
      case 'warm': return <WarmIcon sx={{ color: '#ffaa00' }} />;
      case 'cold': return <ColdIcon sx={{ color: '#4488ff' }} />;
      default: return <HotIcon />;
    }
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <TrendingUp color="success" />;
    if (current < previous) return <TrendingDown color="error" />;
    return <TrendingFlat color="action" />;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (!dashboardData) {
    return (
      <Box p={3}>
        <Alert severity="error">Failed to load dashboard data</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="between" alignItems="center" mb={3}>
        <Typography variant="h4">Analytics & Reports</Typography>
        <Stack direction="row" spacing={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="1month">Last Month</MenuItem>
              <MenuItem value="3months">Last 3 Months</MenuItem>
              <MenuItem value="6months">Last 6 Months</MenuItem>
              <MenuItem value="1year">Last Year</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Report Type</InputLabel>
            <Select
              value={reportType}
              label="Report Type"
              onChange={(e) => setReportType(e.target.value)}
            >
              <MenuItem value="overview">Overview</MenuItem>
              <MenuItem value="sales">Sales Performance</MenuItem>
              <MenuItem value="pipeline">Pipeline Analysis</MenuItem>
              <MenuItem value="team">Team Performance</MenuItem>
            </Select>
          </FormControl>
          <Button
            startIcon={<Refresh />}
            variant="outlined"
            onClick={fetchDashboardData}
          >
            Refresh
          </Button>
          <Button
            startIcon={<Download />}
            variant="contained"
            onClick={() => setExportDialogOpen(true)}
          >
            Export
          </Button>
        </Stack>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between">
                <Box>
                  <Typography variant="h4" color="primary">
                    {dashboardData.totalOpportunities}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Opportunities
                  </Typography>
                </Box>
                <Business sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getTrendIcon(73, 67)}
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +8.2% vs last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between">
                <Box>
                  <Typography variant="h4" color="success.main">
                    {formatCurrency(dashboardData.totalValue)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Pipeline Value
                  </Typography>
                </Box>
                <MonetizationOn sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getTrendIcon(24850000, 22100000)}
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +12.4% vs last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between">
                <Box>
                  <Typography variant="h4" color="warning.main">
                    {formatPercentage(dashboardData.winRate)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Win Rate
                  </Typography>
                </Box>
                <Speed sx={{ fontSize: 40, color: 'warning.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getTrendIcon(42.5, 41)}
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +1.5% vs last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between">
                <Box>
                  <Typography variant="h4" color="info.main">
                    {formatCurrency(dashboardData.averageDealSize)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Deal Size
                  </Typography>
                </Box>
                <AccountBalance sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getTrendIcon(195670, 180200)}
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +8.6% vs last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between">
                <Box>
                  <Typography variant="h4" color="secondary.main">
                    {dashboardData.activitiesThisMonth}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Activities This Month
                  </Typography>
                </Box>
                <Assignment sx={{ fontSize: 40, color: 'secondary.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getTrendIcon(348, 320)}
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +8.8% vs last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between">
                <Box>
                  <Typography variant="h4" color="error.main">
                    {dashboardData.proposalsSent}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Proposals Sent
                  </Typography>
                </Box>
                <Assessment sx={{ fontSize: 40, color: 'error.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getTrendIcon(23, 19)}
                <Typography variant="caption" color="success.main" ml={0.5}>
                  +21.1% vs last month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} mb={4}>
        {/* Trend Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Pipeline Trend (Last 4 Months)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dashboardData.trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip
                    formatter={(value: any, name: any) => [
                      name === 'value' ? formatCurrency(Number(value)) : value,
                      name === 'value' ? 'Pipeline Value' : name === 'opportunities' ? 'Opportunities' : 'Win Rate %'
                    ]}
                  />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="value"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.3}
                    name="Pipeline Value"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="winRate"
                    stroke="#ff7300"
                    strokeWidth={3}
                    name="Win Rate %"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Pipeline by Stage */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Pipeline by Stage
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart width={300} height={300}>
                  <RechartsTooltip
                    formatter={(value: any, name: any) => [formatCurrency(Number(value)), 'Value']}
                  />
                  <Pie 
                    data={dashboardData.pipelineByStage} 
                    dataKey="value" 
                    nameKey="stage" 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={80}
                    fill="#8884d8"
                  >
                    {dashboardData.pipelineByStage.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance Tables */}
      <Grid container spacing={3} mb={4}>
        {/* Top Performers */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Performers
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Sales Rep</TableCell>
                      <TableCell align="right">Deals</TableCell>
                      <TableCell align="right">Value</TableCell>
                      <TableCell align="right">Win Rate</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.topPerformers.map((performer, index) => (
                      <TableRow key={performer.name}>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                              {performer.avatar}
                            </Avatar>
                            {performer.name}
                          </Box>
                        </TableCell>
                        <TableCell align="right">{performer.deals}</TableCell>
                        <TableCell align="right">{formatCurrency(performer.value)}</TableCell>
                        <TableCell align="right">
                          <Chip
                            label={formatPercentage(performer.winRate)}
                            color={performer.winRate > 60 ? 'success' : performer.winRate > 40 ? 'warning' : 'error'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Opportunity Health */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Opportunity Health Distribution
              </Typography>
              <Stack spacing={3}>
                {dashboardData.opportunityHealth.map((health) => (
                  <Box key={health.health}>
                    <Box display="flex" justifyContent="between" alignItems="center" mb={1}>
                      <Box display="flex" alignItems="center">
                        {getHealthIcon(health.health)}
                        <Typography variant="body1" sx={{ ml: 1 }}>
                          {health.health}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {health.count} ({formatPercentage(health.percentage)})
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={health.percentage}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: health.color,
                          borderRadius: 4,
                        },
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activities */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Sales Activities
          </Typography>
          <List>
            {dashboardData.recentActivities.map((activity, index) => (
              <React.Fragment key={activity.id}>
                <ListItem>
                  <ListItemIcon>
                    {activity.type === 'proposal' && <Assessment color="primary" />}
                    {activity.type === 'meeting' && <Schedule color="info" />}
                    {activity.type === 'approval' && <CheckCircle color="success" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={activity.title}
                    secondary={
                      <Stack direction="row" spacing={2} mt={1}>
                        <Typography variant="caption" color="text.secondary">
                          {activity.opportunity}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          by {activity.user}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </Typography>
                      </Stack>
                    }
                  />
                  <Chip
                    label={activity.status}
                    size="small"
                    color={
                      activity.status === 'completed' || activity.status === 'approved'
                        ? 'success'
                        : activity.status === 'pending'
                        ? 'warning'
                        : 'default'
                    }
                  />
                </ListItem>
                {index < dashboardData.recentActivities.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>

      {/* Export Dialog */}
      <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)}>
        <DialogTitle>Export Report</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Choose the format to export your analytics report:
          </Typography>
          <Stack spacing={2} mt={2}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => handleExport('pdf')}
              fullWidth
            >
              Export as PDF
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => handleExport('excel')}
              fullWidth
            >
              Export as Excel
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => handleExport('csv')}
              fullWidth
            >
              Export as CSV
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AnalyticsReportsTab;
