import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Alert,
  CircularProgress,
  Badge,
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Info as InfoIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Assignment as PriorityIcon,
  ExpandMore as ExpandMoreIcon,
  Description as ProposalIcon,
  AccountTree as WorkflowIcon,
  MonetizationOn as DiscountIcon,
  Business as OpportunityIcon,
  Group as GroupIcon,
  Visibility as ViewIcon,
  Comment as CommentIcon,
  Send as SendIcon
} from '@mui/icons-material';

interface Approval {
  id: number;
  type: 'proposal' | 'workflow' | 'discount';
  title: string;
  description: string;
  value?: number;
  opportunity_title: string;
  opportunity_id: string;
  requested_by: string;
  requested_at: string;
  due_at?: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Approved' | 'Rejected';
  approval_type?: string;
  proposal_id?: string;
  workflow_instance_id?: number;
  discount_percent?: number;
}

interface ApprovalDialogProps {
  open: boolean;
  onClose: () => void;
  approval: Approval | null;
  onApprove: (approvalId: number, comments: string, conditions?: string) => void;
  onReject: (approvalId: number, reason: string) => void;
}

const ApprovalDialog: React.FC<ApprovalDialogProps> = ({
  open,
  onClose,
  approval,
  onApprove,
  onReject
}) => {
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [comments, setComments] = useState('');
  const [conditions, setConditions] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = () => {
    if (!approval) return;

    if (action === 'approve') {
      onApprove(approval.id, comments, conditions || undefined);
    } else if (action === 'reject') {
      onReject(approval.id, reason);
    }

    // Reset form
    setAction(null);
    setComments('');
    setConditions('');
    setReason('');
    onClose();
  };

  if (!approval) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center">
          {approval.type === 'proposal' && <ProposalIcon sx={{ mr: 1 }} />}
          {approval.type === 'workflow' && <WorkflowIcon sx={{ mr: 1 }} />}
          {approval.type === 'discount' && <DiscountIcon sx={{ mr: 1 }} />}
          Approval Request: {approval.title}
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Request Details
                </Typography>
                <Stack spacing={2}>
                  <Box display="flex" justifyContent="between">
                    <Typography variant="body2" color="text.secondary">
                      Opportunity:
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {approval.opportunity_title} ({approval.opportunity_id})
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="between">
                    <Typography variant="body2" color="text.secondary">
                      Requested by:
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {approval.requested_by}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="between">
                    <Typography variant="body2" color="text.secondary">
                      Requested on:
                    </Typography>
                    <Typography variant="body2">
                      {new Date(approval.requested_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                  {approval.value && (
                    <Box display="flex" justifyContent="between">
                      <Typography variant="body2" color="text.secondary">
                        Value:
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        ${approval.value.toLocaleString()}
                      </Typography>
                    </Box>
                  )}
                  {approval.discount_percent && (
                    <Box display="flex" justifyContent="between">
                      <Typography variant="body2" color="text.secondary">
                        Discount:
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {approval.discount_percent}%
                      </Typography>
                    </Box>
                  )}
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Description:
                    </Typography>
                    <Typography variant="body2">
                      {approval.description}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {action && (
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ backgroundColor: action === 'approve' ? 'success.light' : 'error.light', opacity: 0.1 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {action === 'approve' ? 'Approve Request' : 'Reject Request'}
                  </Typography>
                  
                  {action === 'approve' ? (
                    <Stack spacing={2}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Comments (Optional)"
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Add any comments about this approval..."
                      />
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Conditions (Optional)"
                        value={conditions}
                        onChange={(e) => setConditions(e.target.value)}
                        placeholder="Add any conditions for this approval..."
                      />
                    </Stack>
                  ) : (
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Rejection Reason *"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Please provide a reason for rejecting this request..."
                      required
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        {!action && (
          <>
            <Button
              startIcon={<RejectIcon />}
              color="error"
              variant="outlined"
              onClick={() => setAction('reject')}
            >
              Reject
            </Button>
            <Button
              startIcon={<ApproveIcon />}
              color="success"
              variant="contained"
              onClick={() => setAction('approve')}
            >
              Approve
            </Button>
          </>
        )}
        {action && (
          <Button
            variant="contained"
            color={action === 'approve' ? 'success' : 'error'}
            onClick={handleSubmit}
            disabled={action === 'reject' && !reason.trim()}
          >
            {action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const MyApprovalsTab: React.FC = () => {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterTab, setFilterTab] = useState(0);

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      // This would be replaced with actual API calls
      const mockApprovals: Approval[] = [
        {
          id: 1,
          type: 'proposal',
          title: 'Indorama Nigeria EDMS Proposal',
          description: 'High-value proposal requires management approval before sending to client.',
          value: 1573740,
          opportunity_title: 'Indorama Nigeria EDMS Frequency Based Load Shedding',
          opportunity_id: 'EMS25124',
          requested_by: 'Apurv Patel',
          requested_at: '2025-08-10T08:30:00Z',
          due_at: '2025-08-11T17:00:00Z',
          priority: 'High',
          status: 'Pending',
          approval_type: 'Price',
          proposal_id: 'PROP-30-001'
        },
        {
          id: 2,
          type: 'discount',
          title: 'ACME Solar PV PPC - 15% Discount',
          description: 'Client requesting 15% discount on the total project value to close the deal.',
          value: 81378800,
          opportunity_title: 'ACME Solar PV PPC',
          opportunity_id: 'REA25101',
          requested_by: 'Vidhyanand Sharma',
          requested_at: '2025-08-09T14:20:00Z',
          due_at: '2025-08-10T17:00:00Z',
          priority: 'High',
          status: 'Pending',
          discount_percent: 15
        },
        {
          id: 3,
          type: 'workflow',
          title: 'HPL Haldia Technical Approval',
          description: 'Technical specifications need approval before proceeding with implementation.',
          opportunity_title: 'HPL Haldia SS22 Phenol SAS and ECMS Engineering',
          opportunity_id: 'EMS25126',
          requested_by: 'Nikunj Shah',
          requested_at: '2025-08-08T11:15:00Z',
          due_at: '2025-08-12T17:00:00Z',
          priority: 'Medium',
          status: 'Pending',
          workflow_instance_id: 123
        }
      ];
      
      setApprovals(mockApprovals);
    } catch (error) {
      console.error('Error fetching approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (approvalId: number, comments: string, conditions?: string) => {
    try {
      // API call to approve
      console.log('Approving:', { approvalId, comments, conditions });
      
      // Update local state
      setApprovals(prev => prev.map(approval => 
        approval.id === approvalId 
          ? { ...approval, status: 'Approved' as const }
          : approval
      ));
    } catch (error) {
      console.error('Error approving:', error);
    }
  };

  const handleReject = async (approvalId: number, reason: string) => {
    try {
      // API call to reject
      console.log('Rejecting:', { approvalId, reason });
      
      // Update local state
      setApprovals(prev => prev.map(approval => 
        approval.id === approvalId 
          ? { ...approval, status: 'Rejected' as const }
          : approval
      ));
    } catch (error) {
      console.error('Error rejecting:', error);
    }
  };

  const openApprovalDialog = (approval: Approval) => {
    setSelectedApproval(approval);
    setDialogOpen(true);
  };

  const getUrgencyColor = (dueAt?: string) => {
    if (!dueAt) return 'default';
    
    const due = new Date(dueAt);
    const now = new Date();
    const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntilDue < 24) return 'error';
    if (hoursUntilDue < 48) return 'warning';
    return 'success';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'proposal': return <ProposalIcon />;
      case 'workflow': return <WorkflowIcon />;
      case 'discount': return <DiscountIcon />;
      default: return <InfoIcon />;
    }
  };

  const getPendingApprovals = () => approvals.filter(a => a.status === 'Pending');
  const getUrgentApprovals = () => getPendingApprovals().filter(a => getUrgencyColor(a.due_at) === 'error');
  const getSoonApprovals = () => getPendingApprovals().filter(a => getUrgencyColor(a.due_at) === 'warning');
  const getNormalApprovals = () => getPendingApprovals().filter(a => getUrgencyColor(a.due_at) === 'success');

  const getFilteredApprovals = () => {
    switch (filterTab) {
      case 0: return getPendingApprovals();
      case 1: return getUrgentApprovals();
      case 2: return getSoonApprovals();
      case 3: return getNormalApprovals();
      default: return getPendingApprovals();
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <CircularProgress size={40} />
      </Box>
    );
  }

  const pendingCount = getPendingApprovals().length;

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="between" alignItems="center" mb={3}>
        <Typography variant="h4">
          My Approvals
          {pendingCount > 0 && (
            <Badge badgeContent={pendingCount} color="error" sx={{ ml: 2 }} />
          )}
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            startIcon={<ApproveIcon />}
            variant="outlined"
            color="success"
            disabled={getPendingApprovals().length === 0}
          >
            Bulk Approve
          </Button>
          <Button
            startIcon={<RejectIcon />}
            variant="outlined"
            color="error"
            disabled={getPendingApprovals().length === 0}
          >
            Bulk Reject
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <WarningIcon color="error" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" color="error">
                    {getUrgentApprovals().length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Due Today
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
                <ScheduleIcon color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" color="warning.main">
                    {getSoonApprovals().length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Due Soon (48hrs)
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
                <ApproveIcon color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" color="success.main">
                    {getNormalApprovals().length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Normal Priority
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
                <GroupIcon color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" color="primary">
                    {pendingCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Pending
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filter Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={filterTab}
          onChange={(e, newValue) => setFilterTab(newValue)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab
            label={
              <Badge badgeContent={pendingCount} color="primary">
                All Pending
              </Badge>
            }
          />
          <Tab
            label={
              <Badge badgeContent={getUrgentApprovals().length} color="error">
                Urgent
              </Badge>
            }
          />
          <Tab
            label={
              <Badge badgeContent={getSoonApprovals().length} color="warning">
                Due Soon
              </Badge>
            }
          />
          <Tab
            label={
              <Badge badgeContent={getNormalApprovals().length} color="success">
                Normal
              </Badge>
            }
          />
        </Tabs>
      </Paper>

      {/* Approvals List */}
      {getFilteredApprovals().length > 0 ? (
        <List>
          {getFilteredApprovals().map((approval, index) => (
            <React.Fragment key={approval.id}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <ListItem disablePadding>
                    <ListItemIcon>
                      {getTypeIcon(approval.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" justifyContent="between">
                          <Typography variant="h6">
                            {approval.title}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip
                              label={approval.type.charAt(0).toUpperCase() + approval.type.slice(1)}
                              size="small"
                              color="primary"
                            />
                            <Chip
                              label={approval.priority}
                              size="small"
                              color={approval.priority === 'High' ? 'error' : approval.priority === 'Medium' ? 'warning' : 'default'}
                            />
                            {approval.due_at && (
                              <Chip
                                icon={<ScheduleIcon />}
                                label={`Due ${new Date(approval.due_at).toLocaleDateString()}`}
                                size="small"
                                color={getUrgencyColor(approval.due_at)}
                              />
                            )}
                          </Box>
                        </Box>
                      }
                      secondary={
                        <Box mt={1}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {approval.description}
                          </Typography>
                          <Box display="flex" alignItems="center" justifyContent="between" mt={2}>
                            <Stack direction="row" spacing={2}>
                              <Typography variant="caption" color="text.secondary">
                                <strong>Opportunity:</strong> {approval.opportunity_title}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                <strong>Requested by:</strong> {approval.requested_by}
                              </Typography>
                              {approval.value && (
                                <Typography variant="caption" color="text.secondary">
                                  <strong>Value:</strong> ${approval.value.toLocaleString()}
                                </Typography>
                              )}
                            </Stack>
                            <Stack direction="row" spacing={1}>
                              <Button
                                size="small"
                                startIcon={<ViewIcon />}
                                onClick={() => openApprovalDialog(approval)}
                              >
                                Review
                              </Button>
                              <Button
                                size="small"
                                startIcon={<RejectIcon />}
                                color="error"
                                variant="outlined"
                                onClick={() => openApprovalDialog(approval)}
                              >
                                Reject
                              </Button>
                              <Button
                                size="small"
                                startIcon={<ApproveIcon />}
                                color="success"
                                variant="contained"
                                onClick={() => openApprovalDialog(approval)}
                              >
                                Approve
                              </Button>
                            </Stack>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                </CardContent>
              </Card>
            </React.Fragment>
          ))}
        </List>
      ) : (
        <Box textAlign="center" py={8}>
          <ApproveIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No pending approvals
          </Typography>
          <Typography variant="body2" color="text.secondary">
            All caught up! You have no pending approval requests.
          </Typography>
        </Box>
      )}

      {/* Approval Dialog */}
      <ApprovalDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        approval={selectedApproval}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </Box>
  );
};

export default MyApprovalsTab;
