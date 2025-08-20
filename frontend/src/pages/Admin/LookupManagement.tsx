import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { apiUrl } from '../../config';
import { apiFetch } from '../../services/auth';

// API base is centralized in src/config.ts (supports REACT_APP_API_BASE)

interface LookupValue {
  id: number;
  category: string;
  value: string;
  display_name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

interface LookupFormData {
  category: string;
  value: string;
  display_name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

// Include 'department' so admins can manage department values as a lookup
const CATEGORIES = ['industry', 'vertical', 'stage', 'priority', 'source', 'solution', 'department'];

const LookupManagement: React.FC = () => {
  const [lookupValues, setLookupValues] = useState<LookupValue[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLookup, setEditingLookup] = useState<LookupValue | null>(null);
  const [formData, setFormData] = useState<LookupFormData>({
    category: 'industry',
    value: '',
    display_name: '',
    description: '',
    sort_order: 1,
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const fetchAllLookupValues = React.useCallback(async () => {
    setLoading(true);
    try {
      console.log('Fetching lookup values from:', apiUrl('/sales/admin/lookup/'));
  const response = await apiFetch(apiUrl('/sales/admin/lookup/'));
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        console.log('Content type:', contentType);
        
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          console.log('Received data:', data);
          setLookupValues(data);
        } else {
          const text = await response.text();
          console.error('Expected JSON but got:', text.substring(0, 200));
          setSnackbar({ open: true, message: 'Server returned invalid response format', severity: 'error' });
        }
      } else {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        setSnackbar({ open: true, message: `Error fetching lookup values: ${response.status}`, severity: 'error' });
      }
    } catch (error) {
      console.error('Error fetching lookup values:', error);
      setSnackbar({ open: true, message: 'Network error fetching lookup values', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllLookupValues();
  }, [fetchAllLookupValues]);

  const handleCreateOrUpdate = async () => {
    setLoading(true);
    try {
      const url = editingLookup 
        ? apiUrl(`/sales/admin/lookup/${editingLookup.id}`)
        : apiUrl('/sales/admin/lookup/');
      
      const method = editingLookup ? 'PUT' : 'POST';
      
  const response = await apiFetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSnackbar({ 
          open: true, 
          message: `Lookup value ${editingLookup ? 'updated' : 'created'} successfully`, 
          severity: 'success' 
        });
        setDialogOpen(false);
        setEditingLookup(null);
        fetchAllLookupValues();
        // Note: The lookup cache will be refreshed when users navigate back to sales pages
        resetForm();
      } else {
        const error = await response.json();
        setSnackbar({ open: true, message: error.detail || 'Error saving lookup value', severity: 'error' });
      }
    } catch (error) {
      console.error('Error saving lookup value:', error);
      setSnackbar({ open: true, message: 'Error saving lookup value', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to deactivate this lookup value?')) {
      return;
    }

    setLoading(true);
    try {
  const response = await apiFetch(apiUrl(`/sales/admin/lookup/${id}`), {
        method: 'DELETE',
      });

      if (response.ok) {
        setSnackbar({ open: true, message: 'Lookup value deactivated successfully', severity: 'success' });
        fetchAllLookupValues();
        // Note: The lookup cache will be refreshed when users navigate back to sales pages
      } else {
        const error = await response.json();
        setSnackbar({ open: true, message: error.detail || 'Error deactivating lookup value', severity: 'error' });
      }
    } catch (error) {
      console.error('Error deactivating lookup value:', error);
      setSnackbar({ open: true, message: 'Error deactivating lookup value', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (lookup: LookupValue) => {
    setEditingLookup(lookup);
    setFormData({
      category: lookup.category,
      value: lookup.value,
      display_name: lookup.display_name || lookup.value, // Use value as fallback if display_name is empty
      description: lookup.description,
      sort_order: lookup.sort_order,
      is_active: lookup.is_active
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      category: 'industry',
      value: '',
      display_name: '',
      description: '',
      sort_order: 1,
      is_active: true
    });
  };

  const filteredValues = selectedCategory === 'all' 
    ? lookupValues 
    : lookupValues.filter(lv => lv.category === selectedCategory);

  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Lookup Value Management
      </Typography>
      
      <Alert severity="info" sx={{ mb: 2 }}>
        <Typography variant="body2">
          <strong>Admin Panel:</strong> Manage dropdown options for the sales module. 
          Changes here will immediately affect all dropdown menus throughout the application.
        </Typography>
      </Alert>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory}
                label="Category"
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <MenuItem value="all">All Categories</MenuItem>
                {CATEGORIES.map(cat => (
                  <MenuItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                resetForm();
                setEditingLookup(null);
                setDialogOpen(true);
              }}
            >
              Add New
            </Button>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchAllLookupValues}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </CardContent>
      </Card>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell>Value</TableCell>
              <TableCell>Display Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Sort Order</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredValues.map((lookup) => (
              <TableRow key={lookup.id}>
                <TableCell>
                  <Chip 
                    label={lookup.category} 
                    size="small" 
                    color="primary"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>{lookup.value}</TableCell>
                <TableCell>{lookup.display_name}</TableCell>
                <TableCell>{lookup.description}</TableCell>
                <TableCell>{lookup.sort_order}</TableCell>
                <TableCell>
                  <Chip 
                    label={lookup.is_active ? 'Active' : 'Inactive'} 
                    size="small"
                    color={lookup.is_active ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton 
                      size="small" 
                      onClick={() => handleEdit(lookup)}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Deactivate">
                    <IconButton 
                      size="small" 
                      onClick={() => handleDelete(lookup.id)}
                      disabled={!lookup.is_active}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingLookup ? 'Edit Lookup Value' : 'Create New Lookup Value'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                label="Category"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                disabled={!!editingLookup}
              >
                {CATEGORIES.map(cat => (
                  <MenuItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Value"
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              required
              helperText="Internal value used in the database (e.g., 'technology')"
            />

            <TextField
              label="Display Name"
              value={formData.display_name}
              onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
              required
              helperText="User-friendly name shown in dropdowns (e.g., 'Technology')"
            />

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              multiline
              rows={2}
              helperText="Optional description for administrative reference"
            />

            <TextField
              label="Sort Order"
              type="number"
              value={formData.sort_order}
              onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 1 })}
              required
              helperText="Order in which this option appears in dropdowns"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleCreateOrUpdate} 
            variant="contained"
            disabled={!formData.value?.trim() || !formData.display_name?.trim() || loading}
          >
            {editingLookup ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LookupManagement;
