import React, { useState, useEffect } from 'react';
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
  Fab,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Assignment as TaskIcon,
  Schedule as ScheduleIcon,
  AttachMoney as BudgetIcon,
  Group as TeamIcon
} from '@mui/icons-material';
import TaskManagement from '../../components/TaskManagement';

interface Project {
  id: number;
  project_id: string;
  name: string;
  description: string;
  client_name: string;
  start_date: string;
  end_date: string;
  estimated_hours: number;
  actual_hours: number;
  budget: number;
  spent_amount: number;
  status: string;
  priority: string;
  project_manager: string;
  created_at: string;
  updated_at: string;
}

interface ProjectFormData {
  project_id: string;
  name: string;
  description: string;
  client_name: string;
  start_date: string;
  end_date: string;
  estimated_hours: number;
  budget: number;
  status: string;
  priority: string;
  project_manager: string;
}

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [openTaskManagement, setOpenTaskManagement] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>({
    project_id: '',
    name: '',
    description: '',
    client_name: '',
    start_date: '',
    end_date: '',
    estimated_hours: 0,
    budget: 0,
    status: 'Planning',
    priority: 'Medium',
    project_manager: ''
  });

  const statusColors: { [key: string]: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } = {
    'Planning': 'info',
    'Active': 'success',
    'On Hold': 'warning',
    'Completed': 'primary',
    'Cancelled': 'error'
  };

  const priorityColors: { [key: string]: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } = {
    'High': 'error',
    'Medium': 'warning',
    'Low': 'info'
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/v1/projects/');
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/v1/projects/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        await fetchProjects();
        handleCloseDialog();
      }
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const handleUpdateProject = async () => {
    if (!editingProject) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/v1/projects/${editingProject.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        await fetchProjects();
        handleCloseDialog();
      }
    } catch (error) {
      console.error('Error updating project:', error);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const response = await fetch(`http://localhost:8000/api/v1/projects/${projectId}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          await fetchProjects();
        }
      } catch (error) {
        console.error('Error deleting project:', error);
      }
    }
  };

  const handleOpenDialog = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        project_id: project.project_id,
        name: project.name,
        description: project.description,
        client_name: project.client_name,
        start_date: project.start_date,
        end_date: project.end_date,
        estimated_hours: project.estimated_hours,
        budget: project.budget,
        status: project.status,
        priority: project.priority,
        project_manager: project.project_manager
      });
    } else {
      setEditingProject(null);
      setFormData({
        project_id: '',
        name: '',
        description: '',
        client_name: '',
        start_date: '',
        end_date: '',
        estimated_hours: 0,
        budget: 0,
        status: 'Planning',
        priority: 'Medium',
        project_manager: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingProject(null);
  };

  const handleOpenTaskManagement = (project: Project) => {
    setSelectedProject(project);
    setOpenTaskManagement(true);
  };

  const handleCloseTaskManagement = () => {
    setOpenTaskManagement(false);
    setSelectedProject(null);
  };

  const calculateProgress = (project: Project) => {
    if (project.estimated_hours === 0) return 0;
    return Math.min((project.actual_hours / project.estimated_hours) * 100, 100);
  };

  const calculateBudgetUsage = (project: Project) => {
    if (project.budget === 0) return 0;
    return Math.min((project.spent_amount / project.budget) * 100, 100);
  };

  const renderProjectCard = (project: Project) => (
    <Card key={project.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Typography variant="h6" component="h2" noWrap>
            {project.name}
          </Typography>
          <Box>
            <Chip 
              label={project.status} 
              color={statusColors[project.status]} 
              size="small" 
              sx={{ mr: 0.5 }}
            />
            <Chip 
              label={project.priority} 
              color={priorityColors[project.priority]} 
              size="small"
            />
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          ID: {project.project_id}
        </Typography>
        
        <Typography variant="body2" gutterBottom>
          Client: {project.client_name}
        </Typography>
        
        <Typography variant="body2" gutterBottom>
          Manager: {project.project_manager}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Last Updated: {new Date(project.updated_at).toLocaleDateString()}
        </Typography>
        
        <Box mt={2}>
          <Typography variant="body2" gutterBottom>
            Progress: {project.actual_hours}h / {project.estimated_hours}h
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={calculateProgress(project)} 
            sx={{ mb: 1 }}
          />
          
          <Typography variant="body2" gutterBottom>
            Budget: ₹{project.spent_amount} / ₹{project.budget}
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={calculateBudgetUsage(project)} 
            color="secondary"
          />
        </Box>
      </CardContent>
      
      <CardActions>
        <Tooltip title="View Details">
          <IconButton size="small" onClick={() => handleOpenDialog(project)}>
            <ViewIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Edit Project">
          <IconButton size="small" onClick={() => handleOpenDialog(project)}>
            <EditIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Manage Tasks">
          <IconButton size="small" onClick={() => handleOpenTaskManagement(project)}>
            <TaskIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete Project">
          <IconButton size="small" onClick={() => handleDeleteProject(project.id)} color="error">
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );

  const renderProjectTable = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Project ID</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Client</TableCell>
            <TableCell>Manager</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Progress</TableCell>
            <TableCell>Budget</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {projects.map((project) => (
            <TableRow key={project.id}>
              <TableCell>{project.project_id}</TableCell>
              <TableCell>{project.name}</TableCell>
              <TableCell>{project.client_name}</TableCell>
              <TableCell>{project.project_manager}</TableCell>
              <TableCell>
                <Chip label={project.status} color={statusColors[project.status]} size="small" />
              </TableCell>
              <TableCell>
                <Chip label={project.priority} color={priorityColors[project.priority]} size="small" />
              </TableCell>
              <TableCell>
                <Box display="flex" alignItems="center">
                  <Box width="100%" mr={1}>
                    <LinearProgress variant="determinate" value={calculateProgress(project)} />
                  </Box>
                  <Typography variant="body2">{Math.round(calculateProgress(project))}%</Typography>
                </Box>
              </TableCell>
              <TableCell>₹{project.spent_amount} / ₹{project.budget}</TableCell>
              <TableCell>
                <IconButton size="small" onClick={() => handleOpenDialog(project)}>
                  <EditIcon />
                </IconButton>
                <IconButton size="small" onClick={() => handleDeleteProject(project.id)}>
                  <DeleteIcon />
                </IconButton>
                <IconButton size="small" onClick={() => handleOpenTaskManagement(project)}>
                  <TaskIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Project Management
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Project Management
        </Typography>
        <Box>
          <Button
            variant={viewMode === 'cards' ? 'contained' : 'outlined'}
            onClick={() => setViewMode('cards')}
            sx={{ mr: 1 }}
          >
            Cards
          </Button>
          <Button
            variant={viewMode === 'table' ? 'contained' : 'outlined'}
            onClick={() => setViewMode('table')}
          >
            Table
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TaskIcon color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Projects
                  </Typography>
                  <Typography variant="h5">
                    {projects.length}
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
                <ScheduleIcon color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Active Projects
                  </Typography>
                  <Typography variant="h5">
                    {projects.filter(p => p.status === 'Active').length}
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
                <BudgetIcon color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Budget
                  </Typography>
                  <Typography variant="h5">
                    ₹{projects.reduce((sum, p) => sum + p.budget, 0).toLocaleString()}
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
                <TeamIcon color="info" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Completed
                  </Typography>
                  <Typography variant="h5">
                    {projects.filter(p => p.status === 'Completed').length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Projects Display */}
      {viewMode === 'cards' ? (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              {renderProjectCard(project)}
            </Grid>
          ))}
        </Grid>
      ) : (
        renderProjectTable()
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => handleOpenDialog()}
      >
        <AddIcon />
      </Fab>

      {/* Project Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingProject ? 'Edit Project' : 'Create New Project'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Project ID"
                value={formData.project_id}
                onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Project Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                label="Client Name"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Project Manager"
                value={formData.project_manager}
                onChange={(e) => setFormData({ ...formData, project_manager: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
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
                label="Budget (₹)"
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {['Planning', 'Active', 'On Hold', 'Completed', 'Cancelled'].map((option) => (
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
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={editingProject ? handleUpdateProject : handleCreateProject}
            variant="contained"
          >
            {editingProject ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Task Management Dialog */}
      {selectedProject && (
        <TaskManagement
          open={openTaskManagement}
          onClose={handleCloseTaskManagement}
          projectId={selectedProject.project_id}
          projectName={selectedProject.name}
        />
      )}
    </Box>
  );
};

export default ProjectsPage;