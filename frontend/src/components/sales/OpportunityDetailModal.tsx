import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tabs,
  Tab,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Divider,
  LinearProgress,
  Stack,
  Alert,
  CircularProgress,
  Badge,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import {
  Close as CloseIcon,
  Edit as EditIcon,
  ContentCopy as CloneIcon,
  Transform as ConvertIcon,
  Archive as ArchiveIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  VideoCall as MeetingIcon,
  Note as NoteIcon,
  Timeline as TimelineIcon,
  Description as ProposalIcon,
  AccountTree as WorkflowIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  Speed as SpeedIcon,
  Add as AddIcon,
  Comment as CommentIcon,
  Visibility as ViewIcon,
  GetApp as DownloadIcon,
  Send as SendIcon
} from '@mui/icons-material';

interface OpportunityDetailModalProps {
  open: boolean;
  onClose: () => void;
  opportunity: any;
  onUpdate: (updatedOpportunity: any) => void;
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
      id={`opportunity-tabpanel-${index}`}
      aria-labelledby={`opportunity-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const OpportunityDetailModal: React.FC<OpportunityDetailModalProps> = ({
  open,
  onClose,
  opportunity,
  onUpdate
}) => {
  const [currentTab, setCurrentTab] = useState(0);
  const [intelligence, setIntelligence] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  // Workflows removed
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (open && opportunity) {
      fetchOpportunityData();
    }
  }, [open, opportunity]);

  const fetchOpportunityData = async () => {
    if (!opportunity?.id) return;
    
    setLoading(true);
    try {
      // Fetch intelligence data
      const intelligenceResponse = await fetch(`/api/v1/sales/opportunities/${opportunity.id}/intelligence/`);
      if (intelligenceResponse.ok) {
        const intelligenceData = await intelligenceResponse.json();
        setIntelligence(intelligenceData);
      }

      // Fetch activities
      const activitiesResponse = await fetch(`/api/v1/sales/opportunities/${opportunity.id}/activity-trail/`);
      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData);
      }

      // Fetch proposals
      const proposalsResponse = await fetch(`/api/v1/sales/opportunities/${opportunity.id}/proposals/`);
      if (proposalsResponse.ok) {
        const proposalsData = await proposalsResponse.json();
        setProposals(proposalsData);
      }

  // Workflows removed
    } catch (error) {
      console.error('Error fetching opportunity data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getRiskLevelColor = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case 'low': return 'success';
      case 'medium': return 'warning';
      case 'high': return 'error';
      default: return 'default';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!opportunity) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      PaperProps={{
        style: { height: '90vh' }
      }}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h5" component="div">
              {opportunity.project_title}
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              {opportunity.client_name} • {opportunity.opportunity_id}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            {intelligence && (
              <>
                <Chip
                  icon={<SpeedIcon />}
                  label={`Health: ${Math.round(intelligence.health_analytics?.current_health_score || 0)}%`}
                  color={getHealthScoreColor(intelligence.health_analytics?.current_health_score || 0)}
                  size="small"
                />
                <Chip
                  label={opportunity.stage}
                  color="primary"
                  size="small"
                />
                <Chip
                  label={formatCurrency(opportunity.estimated_value)}
                  color="secondary"
                  size="small"
                />
                <Chip
                  icon={<WarningIcon />}
                  label={intelligence.health_analytics?.risk_level || 'Low'}
                  color={getRiskLevelColor(intelligence.health_analytics?.risk_level)}
                  size="small"
                />
              </>
            )}
            <Tooltip title="Edit Opportunity">
              <IconButton onClick={() => setEditMode(!editMode)} color="primary">
                <EditIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Clone Opportunity">
              <IconButton color="secondary">
                <CloneIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Convert to Project">
              <IconButton color="success">
                <ConvertIcon />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent dividers style={{ padding: 0 }}>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          aria-label="opportunity detail tabs"
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab
            label={
              <Box display="flex" alignItems="center">
                <BusinessIcon sx={{ mr: 1, fontSize: 20 }} />
                Details
              </Box>
            }
          />
          <Tab
            label={
              <Box display="flex" alignItems="center">
                <TimelineIcon sx={{ mr: 1, fontSize: 20 }} />
                Activity Trail
                {activities.length > 0 && (
                  <Badge badgeContent={activities.length} color="primary" sx={{ ml: 1 }} />
                )}
              </Box>
            }
          />
          <Tab
            label={
              <Box display="flex" alignItems="center">
                <ProposalIcon sx={{ mr: 1, fontSize: 20 }} />
                Proposals
                {proposals.length > 0 && (
                  <Badge badgeContent={proposals.length} color="secondary" sx={{ ml: 1 }} />
                )}
              </Box>
            }
          />
          {/* Workflows Tab removed */}
        </Tabs>

        {/* Tab Panels */}
        <TabPanel value={currentTab} index={0}>
          {/* Details Tab - Enhanced Form */}
          <Grid container spacing={3}>
            {/* Left Column - Basic Info */}
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Opportunity Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Project Title"
                        value={opportunity.project_title}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Client Name"
                        value={opportunity.client_name}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Contact Person"
                        value={opportunity.contact_person}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Email"
                        value={opportunity.email}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Estimated Value"
                        value={opportunity.estimated_value}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Probability"
                        value={`${opportunity.probability}%`}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Description"
                        value={opportunity.description}
                        InputProps={{ readOnly: !editMode }}
                        variant={editMode ? "outlined" : "filled"}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Right Column - Intelligence Dashboard */}
            <Grid item xs={12} md={4}>
              <Stack spacing={2}>
                {/* Health Score Card */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                      <SpeedIcon sx={{ mr: 1 }} />
                      Opportunity Health
                    </Typography>
                    {intelligence ? (
                      <>
                        <Box display="flex" alignItems="center" mb={2}>
                          <CircularProgress
                            variant="determinate"
                            value={intelligence.health_analytics?.current_health_score || 0}
                            size={60}
                            color={getHealthScoreColor(intelligence.health_analytics?.current_health_score || 0)}
                          />
                          <Box ml={2}>
                            <Typography variant="h4">
                              {Math.round(intelligence.health_analytics?.current_health_score || 0)}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Health Score
                            </Typography>
                          </Box>
                        </Box>
                        <Stack spacing={1}>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="body2">Risk Level:</Typography>
                            <Chip
                              label={intelligence.health_analytics?.risk_level || 'Low'}
                              color={getRiskLevelColor(intelligence.health_analytics?.risk_level)}
                              size="small"
                            />
                          </Box>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="body2">Days Since Contact:</Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {intelligence.activity_intelligence?.days_since_last_contact || 0}
                            </Typography>
                          </Box>
                        </Stack>
                      </>
                    ) : (
                      <CircularProgress size={40} />
                    )}
                  </CardContent>
                </Card>

                {/* Quick Stats Card */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Quick Stats
                    </Typography>
                    {intelligence ? (
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Activities
                          </Typography>
                          <Typography variant="h6">
                            {intelligence.activity_intelligence?.total_activities || 0}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Proposals
                          </Typography>
                          <Typography variant="h6">
                            {intelligence.proposal_intelligence?.total_proposals || 0}
                          </Typography>
                        </Grid>
                        {/* Active Workflows removed */}
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Last Activity
                          </Typography>
                          <Typography variant="body2">
                            {intelligence.activity_intelligence?.last_activity_date
                              ? formatDate(intelligence.activity_intelligence.last_activity_date).split(',')[0]
                              : 'None'
                            }
                          </Typography>
                        </Grid>
                      </Grid>
                    ) : (
                      <CircularProgress size={30} />
                    )}
                  </CardContent>
                </Card>

                {/* Recommendations Card */}
                {intelligence?.health_analytics?.recommendations?.length > 0 && (
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Recommendations
                      </Typography>
                      <Stack spacing={1}>
                        {intelligence.health_analytics.recommendations.map((rec: string, index: number) => (
                          <Alert key={index} severity="info">
                            {rec}
                          </Alert>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                )}

                {/* Quick Actions */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Quick Actions
                    </Typography>
                    <Stack spacing={1}>
                      <Button
                        startIcon={<PhoneIcon />}
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        Log Call
                      </Button>
                      <Button
                        startIcon={<EmailIcon />}
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        Send Email
                      </Button>
                      <Button
                        startIcon={<MeetingIcon />}
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        Schedule Meeting
                      </Button>
                      <Button
                        startIcon={<ProposalIcon />}
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        Create Proposal
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={currentTab} index={1}>
          {/* Activity Trail Tab */}
          <Box display="flex" justifyContent="between" alignItems="center" mb={2}>
            <Typography variant="h6">Activity Timeline</Typography>
            <Button
              startIcon={<AddIcon />}
              variant="contained"
              color="primary"
            >
              Add Activity
            </Button>
          </Box>
          
          {loading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : activities.length > 0 ? (
            <List>
              {activities.map((activity: any, index: number) => (
                <React.Fragment key={activity.id}>
                  <ListItem alignItems="flex-start">
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                        {activity.activity_type === 'Call' && <PhoneIcon fontSize="small" />}
                        {activity.activity_type === 'Email' && <EmailIcon fontSize="small" />}
                        {activity.activity_type === 'Meeting' && <MeetingIcon fontSize="small" />}
                        {!['Call', 'Email', 'Meeting'].includes(activity.activity_type) && <NoteIcon fontSize="small" />}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" justifyContent="between">
                          <Typography variant="subtitle1">
                            {activity.subject}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip
                              label={activity.activity_type}
                              size="small"
                              color="primary"
                            />
                            <Chip
                              label={activity.priority}
                              size="small"
                              color={activity.priority === 'High' ? 'error' : activity.priority === 'Medium' ? 'warning' : 'default'}
                            />
                            {activity.activity_score && (
                              <Chip
                                label={`Score: ${activity.activity_score}/10`}
                                size="small"
                                color="success"
                              />
                            )}
                          </Box>
                        </Box>
                      }
                      secondary={
                        <Box mt={1}>
                          <Typography variant="body2" color="text.secondary">
                            {activity.description}
                          </Typography>
                          <Box display="flex" alignItems="center" mt={1} gap={2}>
                            <Typography variant="caption" color="text.secondary">
                              {formatDate(activity.created_at)} • {activity.sales_person}
                            </Typography>
                            {activity.remarks_count > 0 && (
                              <Chip
                                icon={<CommentIcon />}
                                label={`${activity.remarks_count} remarks`}
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < activities.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          ) : (
            <Box textAlign="center" py={4}>
              <Typography variant="body1" color="text.secondary">
                No activities recorded yet.
              </Typography>
              <Button
                startIcon={<AddIcon />}
                variant="outlined"
                sx={{ mt: 2 }}
              >
                Add First Activity
              </Button>
            </Box>
          )}
        </TabPanel>

        <TabPanel value={currentTab} index={2}>
          {/* Proposals Tab */}
          <Box display="flex" justifyContent="between" alignItems="center" mb={2}>
            <Typography variant="h6">Proposals</Typography>
            <Button
              startIcon={<AddIcon />}
              variant="contained"
              color="primary"
            >
              Create Proposal
            </Button>
          </Box>

          {loading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : proposals.length > 0 ? (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Proposal ID</TableCell>
                    <TableCell>Title</TableCell>
                    <TableCell>Value</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Version</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {proposals.map((proposal: any) => (
                    <TableRow key={proposal.id}>
                      <TableCell>{proposal.proposal_id}</TableCell>
                      <TableCell>{proposal.proposal_title}</TableCell>
                      <TableCell>{formatCurrency(proposal.proposal_value)}</TableCell>
                      <TableCell>
                        <Chip
                          label={proposal.proposal_status}
                          size="small"
                          color={
                            proposal.proposal_status === 'Sent' ? 'info' :
                            proposal.proposal_status === 'Accepted' ? 'success' :
                            proposal.proposal_status === 'Rejected' ? 'error' :
                            'default'
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {proposal.document_version}
                          {proposal.is_current_version && (
                            <Chip label="Current" size="small" color="primary" sx={{ ml: 1 }} />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {formatDate(proposal.created_at).split(',')[0]}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <IconButton size="small" color="primary">
                            <ViewIcon />
                          </IconButton>
                          <IconButton size="small" color="secondary">
                            <DownloadIcon />
                          </IconButton>
                          <IconButton size="small" color="success">
                            <SendIcon />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box textAlign="center" py={4}>
              <Typography variant="body1" color="text.secondary">
                No proposals created yet.
              </Typography>
              <Button
                startIcon={<AddIcon />}
                variant="outlined"
                sx={{ mt: 2 }}
              >
                Create First Proposal
              </Button>
            </Box>
          )}
        </TabPanel>

  {/* Workflows panel removed */}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {editMode && (
          <Button variant="contained" color="primary">
            Save Changes
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default OpportunityDetailModal;
