import React, { useEffect } from 'react';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Chip,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { fetchAnalytics } from '../../store/slices/analyticsSlice';
import { fetchOpportunities } from '../../store/slices/opportunitySlice';
import { fetchUsers } from '../../store/slices/userSlice';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  People,
  AttachMoney,
  Assignment,
  Timeline
} from '@mui/icons-material';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, icon, color }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="h6">
            {title}
          </Typography>
          <Typography variant="h4" component="div">
            {value}
          </Typography>
          {change !== undefined && (
            <Chip
              label={`${change > 0 ? '+' : ''}${change}%`}
              color={change > 0 ? 'success' : 'error'}
              size="small"
              sx={{ mt: 1 }}
            />
          )}
        </Box>
        <Box
          sx={{
            backgroundColor: color,
            borderRadius: '50%',
            p: 2,
            color: 'white'
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const ExecutiveDashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: analytics, loading: analyticsLoading, error: analyticsError } = useSelector(
    (state: RootState) => state.analytics
  );
  const { opportunities, loading: opportunitiesLoading } = useSelector(
    (state: RootState) => state.opportunities
  );
  const { users, loading: usersLoading } = useSelector(
    (state: RootState) => state.users
  );

  useEffect(() => {
    dispatch(fetchAnalytics());
    dispatch(fetchOpportunities());
    dispatch(fetchUsers());
  }, [dispatch]);

  const loading = analyticsLoading || opportunitiesLoading || usersLoading;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (analyticsError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {analyticsError}
      </Alert>
    );
  }

  // Prepare data for charts
  const revenueData = analytics?.trend_data?.map(item => ({
    date: new Date(item.date).toLocaleDateString(),
    revenue: item.revenue,
    opportunities: item.opportunities
  })) || [];

  const opportunityByStage = opportunities.reduce((acc: any, opp) => {
    acc[opp.stage] = (acc[opp.stage] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(opportunityByStage).map(([stage, count]) => ({
    name: stage,
    value: count as number
  }));

  const topPerformers = analytics?.performance_metrics?.top_performers || [];

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Executive Dashboard
      </Typography>
      
      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Revenue"
            value={`$${analytics?.revenue_metrics?.total_revenue?.toLocaleString() || 0}`}
            change={analytics?.revenue_metrics?.revenue_growth}
            icon={<AttachMoney />}
            color="#4caf50"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Opportunities"
            value={analytics?.sales_pipeline?.total_opportunities || 0}
            icon={<Assignment />}
            color="#2196f3"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Conversion Rate"
            value={`${analytics?.sales_pipeline?.conversion_rate || 0}%`}
            icon={<TrendingUp />}
            color="#ff9800"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Users"
            value={users.filter(u => u.is_active).length}
            icon={<People />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Revenue Trend Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Revenue Trends
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Revenue ($)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Opportunities by Stage */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Opportunities by Stage
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : '0'}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Performers */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Performers
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topPerformers}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="performance_score" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Button
                  variant="contained"
                  startIcon={<People />}
                  fullWidth
                  href="/users"
                >
                  Manage Users
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Assignment />}
                  fullWidth
                  href="/opportunities"
                >
                  View Opportunities
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Timeline />}
                  fullWidth
                  href="/workflows"
                >
                  Configure Workflows
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => {
                    dispatch(fetchAnalytics());
                    dispatch(fetchOpportunities());
                    dispatch(fetchUsers());
                  }}
                >
                  Refresh Data
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExecutiveDashboard;
