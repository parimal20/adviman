import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  TextField,
  MenuItem,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Paper,
  Snackbar
} from '@mui/material';
import { apiUrl } from '../config';

export interface SalesActivity {
  id: number;
  opportunity_id: number;
  activity_type: string;
  subject: string;
  description?: string;
  activity_date: string; // ISO
  duration_minutes?: number;
  outcome?: string;
  next_action?: string;
  next_action_date?: string; // ISO
  sales_person: string;
  created_at: string;
}

interface ActivityTrailProps {
  opportunityId: number;
  defaultSalesPerson?: string;
  canAdd?: boolean;
}

const ACTIVITY_TYPES = ['Call', 'Email', 'Meeting', 'Note', 'Follow-up'];

const ActivityTrail: React.FC<ActivityTrailProps> = ({ opportunityId, defaultSalesPerson = '', canAdd = true }) => {
  const [activities, setActivities] = React.useState<SalesActivity[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<{ open: boolean; message: string; severity: 'success' | 'error' }>(
    { open: false, message: '', severity: 'success' }
  );
  const [hasMore, setHasMore] = React.useState(false);
  const [pagination, setPagination] = React.useState({ skip: 0, limit: 20, total: 0 });
  const [form, setForm] = React.useState({
    activity_type: 'Call',
    subject: '',
    description: '',
    activity_date: new Date().toISOString().slice(0, 16), // yyyy-MM-ddTHH:mm
    duration_minutes: '' as string | number,
    outcome: '',
    next_action: '',
    next_action_date: '',
    sales_person: defaultSalesPerson || ''
  });

  const fetchActivities = React.useCallback(async (reset: boolean = true, skipOverride?: number) => {
    if (!opportunityId) return;
    setLoading(true);
    setError(null);
    try {
      // Avoid depending on pagination.skip inside the callback to prevent lint warnings
      const effectiveSkip = skipOverride ?? 0;
      const params = new URLSearchParams({ skip: String(effectiveSkip), limit: String(pagination.limit) });
      const res = await fetch(apiUrl(`/sales/activities/opportunity/${opportunityId}?${params.toString()}`));
      if (!res.ok) throw new Error(`Failed to load activities (${res.status})`);
      const data = await res.json();
      const items: SalesActivity[] = data.items || [];
      setPagination(p => ({ ...p, skip: data.skip ?? effectiveSkip, limit: data.limit ?? p.limit, total: data.total ?? items.length }));
      setHasMore(((data.skip ?? effectiveSkip) + items.length) < (data.total ?? items.length));
      setActivities(prev => (reset ? items : [...prev, ...items]));
    } catch (e: any) {
      setError(e.message || 'Failed to load activities');
    } finally {
      setLoading(false);
    }
  // Keep dependency surface minimal to avoid re-fetch loops on each render
  }, [opportunityId, pagination.limit]);

  React.useEffect(() => {
    fetchActivities(true, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunityId]);

  React.useEffect(() => {
    if (defaultSalesPerson && !form.sales_person) {
      setForm(prev => ({ ...prev, sales_person: defaultSalesPerson }));
    }
  }, [defaultSalesPerson, form.sales_person]);

  const onSubmit = async () => {
    if (!form.subject || !form.activity_date || !form.activity_type) return;
    try {
      const payload: any = {
        opportunity_id: opportunityId,
        activity_type: form.activity_type,
        subject: form.subject,
        description: form.description || undefined,
        activity_date: new Date(form.activity_date).toISOString(),
        duration_minutes: form.duration_minutes ? Number(form.duration_minutes) : undefined,
        outcome: form.outcome || undefined,
        next_action: form.next_action || undefined,
        next_action_date: form.next_action_date ? new Date(form.next_action_date).toISOString() : undefined,
        sales_person: form.sales_person || 'Unknown'
      };

  const res = await fetch(apiUrl('/sales/activities/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to add activity');
  setToast({ open: true, message: 'Activity added', severity: 'success' });
      setForm({
        activity_type: 'Call',
        subject: '',
        description: '',
        activity_date: new Date().toISOString().slice(0, 16),
        duration_minutes: '',
        outcome: '',
        next_action: '',
        next_action_date: '',
        sales_person: defaultSalesPerson || ''
      });
  setPagination(p => ({ ...p, skip: 0 }));
  fetchActivities(true);
    } catch (e) {
  setToast({ open: true, message: 'Failed to add activity', severity: 'error' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">Activity Trail</Typography>
  <Button onClick={() => fetchActivities(true)} size="small">Refresh</Button>
      </Box>

  {loading && activities.length === 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <CircularProgress size={18} />
          <Typography variant="body2">Loading activities…</Typography>
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {canAdd && (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3}>
              <TextField select fullWidth label="Type" value={form.activity_type}
                onChange={e => setForm({ ...form, activity_type: e.target.value })}>
                {ACTIVITY_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={5}>
              <TextField fullWidth label="Subject" value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth type="datetime-local" label="Activity Date"
                InputLabelProps={{ shrink: true }} value={form.activity_date}
                onChange={e => setForm({ ...form, activity_date: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={2} label="Description" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField fullWidth label="Duration (min)" type="number" value={form.duration_minutes}
                onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField fullWidth label="Outcome" value={form.outcome}
                onChange={e => setForm({ ...form, outcome: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField fullWidth label="Next Action" value={form.next_action}
                onChange={e => setForm({ ...form, next_action: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField fullWidth type="datetime-local" label="Next Action Date"
                InputLabelProps={{ shrink: true }} value={form.next_action_date}
                onChange={e => setForm({ ...form, next_action_date: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Sales Person" value={form.sales_person}
                onChange={e => setForm({ ...form, sales_person: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', height: '100%' }}>
                <Button variant="contained" onClick={onSubmit} disabled={!form.subject}>Add Activity</Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

  <List>
        {activities.map((a) => (
          <React.Fragment key={a.id}>
            <ListItem alignItems="flex-start">
              <ListItemText
                primary={`${a.activity_type}: ${a.subject}`}
                secondary={
                  <>
                    <Typography component="span" variant="body2" color="text.secondary">
                      {new Date(a.activity_date).toLocaleString()} — by {a.sales_person}
                    </Typography>
                    {a.description ? <><br />{a.description}</> : null}
                    {(a.outcome || a.next_action || a.next_action_date) ? (
                      <>
                        <br />
                        {a.outcome && <Typography component="span" variant="body2">Outcome: {a.outcome}. </Typography>}
                        {a.next_action && <Typography component="span" variant="body2">Next: {a.next_action} </Typography>}
                        {a.next_action_date && <Typography component="span" variant="body2">on {new Date(a.next_action_date).toLocaleString()}</Typography>}
                      </>
                    ) : null}
                  </>
                }
              />
            </ListItem>
            <Divider component="li" />
          </React.Fragment>
        ))}
        {activities.length === 0 && !loading && (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
            No activities yet.
          </Typography>
        )}
        {hasMore && (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="outlined"
              onClick={() => {
                const nextSkip = pagination.skip + pagination.limit;
                setPagination(p => ({ ...p, skip: nextSkip }));
                fetchActivities(false, nextSkip);
              }}
              disabled={loading}
            >
              {loading ? 'Loading…' : 'Load more'}
            </Button>
          </Box>
        )}
      </List>
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast(t => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setToast(t => ({ ...t, open: false }))} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ActivityTrail;
