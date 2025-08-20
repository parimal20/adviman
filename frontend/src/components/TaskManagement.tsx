import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  // CardActions,
  Chip,
  IconButton,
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
  // Fab,
  // List,
  // ListItem,
  // ListItemText,
  // ListItemSecondaryAction,
  Avatar,
  // Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assignment as TaskIcon,
  // Person as PersonIcon,
  // AccessTime as TimeIcon,
  CheckCircle as CompleteIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon
} from '@mui/icons-material';
import { apiUrl } from '../config';

interface Task {
  id: number;
  project_id: string;
  task_name: string;
  description: string;
  assigned_to: string;
  estimated_hours: number;
  actual_hours: number;
  start_date: string;
  due_date: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

interface TaskFormData {
  project_id: string;
  task_name: string;
  description: string;
  assigned_to: string;
  estimated_hours: number;
  start_date: string;
  due_date: string;
  status: string;
  priority: string;
}

interface TaskManagementProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  projectName: string;
}

const TaskManagement: React.FC<TaskManagementProps> = ({ 
  open, 
  onClose, 
  projectId, 
  projectName 
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [openTaskDialog, setOpenTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<TaskFormData>({
    project_id: projectId,
    task_name: '',
    description: '',
    assigned_to: '',
    estimated_hours: 0,
    start_date: '',
    due_date: '',
    status: 'Not Started',
    priority: 'Medium'
  });

  const statusColors: { [key: string]: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } = {
    'Not Started': 'default',
    'In Progress': 'info',
    'Completed': 'success',
    'On Hold': 'warning'
  };

  const priorityColors: { [key: string]: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } = {
    'High': 'error',
    'Medium': 'warning',
    'Low': 'info'
  };

  const fetchTasks = React.useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(apiUrl(`/projects/tasks/project/${projectId}`));
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (open) {
      fetchTasks();
    }
  }, [open, projectId, fetchTasks]);

  // fetchTasks moved above and memoized

  const handleCreateTask = async () => {
    try {
  const response = await fetch(apiUrl('/projects/tasks/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        await fetchTasks();
        handleCloseTaskDialog();
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleUpdateTask = async () => {
    if (!editingTask) return;
    
    try {
  const response = await fetch(apiUrl(`/projects/tasks/${editingTask.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        await fetchTasks();
        handleCloseTaskDialog();
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
  const response = await fetch(apiUrl(`/projects/tasks/${taskId}`), {
          method: 'DELETE',
        });
        
        if (response.ok) {
          await fetchTasks();
        }
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const handleOpenTaskDialog = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        project_id: task.project_id,
        task_name: task.task_name,
        description: task.description,
        assigned_to: task.assigned_to,
        estimated_hours: task.estimated_hours,
        start_date: task.start_date,
        due_date: task.due_date,
        status: task.status,
        priority: task.priority
      });
    } else {
      setEditingTask(null);
      setFormData({
        project_id: projectId,
        task_name: '',
        description: '',
        assigned_to: '',
        estimated_hours: 0,
        start_date: '',
        due_date: '',
        status: 'Not Started',
        priority: 'Medium'
      });
    }
    setOpenTaskDialog(true);
  };

  const handleCloseTaskDialog = () => {
    setOpenTaskDialog(false);
    setEditingTask(null);
  };

  const calculateTaskProgress = (task: Task) => {
    if (task.estimated_hours === 0) return 0;
    return Math.min((task.actual_hours / task.estimated_hours) * 100, 100);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CompleteIcon color="success" />;
      case 'In Progress':
        return <StartIcon color="info" />;
      case 'On Hold':
        return <PauseIcon color="warning" />;
      default:
        return <TaskIcon color="disabled" />;
    }
  };

  const taskStats = {
    total: tasks.length,
    notStarted: tasks.filter(t => t.status === 'Not Started').length,
    inProgress: tasks.filter(t => t.status === 'In Progress').length,
    completed: tasks.filter(t => t.status === 'Completed').length,
    onHold: tasks.filter(t => t.status === 'On Hold').length
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h5">
              Task Management - {projectName}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenTaskDialog()}
            >
              Add Task
            </Button>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          {loading ? (
            <LinearProgress />
          ) : (
            <>
              {/* Task Statistics */}
              <Grid container spacing={2} mb={3}>
                <Grid item xs={6} sm={3} md={2.4}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center', py: 1 }}>
                      <Typography variant="h4" color="primary">
                        {taskStats.total}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Tasks
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3} md={2.4}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center', py: 1 }}>
                      <Typography variant="h4" color="text.secondary">
                        {taskStats.notStarted}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Not Started
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3} md={2.4}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center', py: 1 }}>
                      <Typography variant="h4" color="info.main">
                        {taskStats.inProgress}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        In Progress
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3} md={2.4}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center', py: 1 }}>
                      <Typography variant="h4" color="success.main">
                        {taskStats.completed}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Completed
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={6} sm={3} md={2.4}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center', py: 1 }}>
                      <Typography variant="h4" color="warning.main">
                        {taskStats.onHold}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        On Hold
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Tasks List */}
              {tasks.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <TaskIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No tasks found for this project
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Click "Add Task" to create your first task
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Task</TableCell>
                        <TableCell>Assigned To</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Priority</TableCell>
                        <TableCell>Progress</TableCell>
                        <TableCell>Due Date</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tasks.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="subtitle2">
                                {task.task_name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {task.description?.substring(0, 50)}
                                {task.description?.length > 50 ? '...' : ''}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center">
                              <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }}>
                                {task.assigned_to.charAt(0).toUpperCase()}
                              </Avatar>
                              {task.assigned_to}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={task.status} 
                              color={statusColors[task.status]} 
                              size="small"
                              icon={getStatusIcon(task.status)}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={task.priority} 
                              color={priorityColors[task.priority]} 
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center">
                              <Box width="100%" mr={1}>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={calculateTaskProgress(task)}
                                />
                              </Box>
                              <Typography variant="body2">
                                {Math.round(calculateTaskProgress(task))}%
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {task.actual_hours}h / {task.estimated_hours}h
                            </Typography>
                          </TableCell>
                          <TableCell>{task.due_date}</TableCell>
                          <TableCell>
                            <IconButton size="small" onClick={() => handleOpenTaskDialog(task)}>
                              <EditIcon />
                            </IconButton>
                            <IconButton size="small" onClick={() => handleDeleteTask(task.id)}>
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={onClose}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Task Form Dialog */}
      <Dialog open={openTaskDialog} onClose={handleCloseTaskDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingTask ? 'Edit Task' : 'Create New Task'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Task Name"
                value={formData.task_name}
                onChange={(e) => setFormData({ ...formData, task_name: e.target.value })}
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
                label="Assigned To"
                value={formData.assigned_to}
                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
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
                label="Due Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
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
                {['Not Started', 'In Progress', 'Completed', 'On Hold'].map((option) => (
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
          <Button onClick={handleCloseTaskDialog}>Cancel</Button>
          <Button 
            onClick={editingTask ? handleUpdateTask : handleCreateTask}
            variant="contained"
          >
            {editingTask ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TaskManagement;
