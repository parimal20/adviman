import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Card,
  CardContent,
  IconButton,
  Tooltip
} from '@mui/material';
import { Publish as ImportIcon } from '@mui/icons-material';
import { apiUrl } from '../../config';
import axios from 'axios';

interface ImportResult {
  success: boolean;
  imported_count: number;
  updated_count: number;
  total_rows: number;
  errors: string[];
}

interface ExportImportProps {
  onImportComplete?: () => void;
}

const ExportImport: React.FC<ExportImportProps> = ({ onImportComplete }) => {
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setImportResult(null);
      setOpen(true); // Open dialog when file is selected
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

  const response = await axios.post(apiUrl('/sales/opportunities/import'), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setImportResult(response.data);
      
      // Always call the callback to refresh data, regardless of partial success
      if (onImportComplete) {
        // Add a small delay to ensure backend processing is complete
        setTimeout(() => {
          onImportComplete();
        }, 1000);
      }
    } catch (error: any) {
      console.error('Import error:', error);
      setImportResult({
        success: false,
        imported_count: 0,
        updated_count: 0,
        total_rows: 0,
        errors: [error.response?.data?.detail || 'Import failed']
      });
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedFile(null);
    setImportResult(null);
  };

  const handleIconClick = () => {
    // Trigger file input click directly
    const fileInput = document.getElementById('import-file-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  };

  return (
    <>
      <input
        accept=".xlsx,.xls"
        style={{ display: 'none' }}
        id="import-file-input"
        type="file"
        onChange={handleFileSelect}
      />
      <Tooltip title="Import Opportunities">
        <IconButton
          onClick={handleIconClick}
          sx={{ 
            backgroundColor: 'action.hover',
            '&:hover': { backgroundColor: 'action.selected' }
          }}
        >
          <ImportIcon />
        </IconButton>
      </Tooltip>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Import Sales Opportunities</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" paragraph>
            Import sales opportunities from Excel file. Use the export function in Settings ⚙️ to get the template with dropdown validation.
          </Typography>
          
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Tip:</strong> Click the Settings icon (⚙️) in the page header to export data with dropdown validation or manage dropdown options.
            </Typography>
          </Alert>
          
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom color="primary">
                Upload Excel File
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Upload an Excel file to import or update sales opportunities.
              </Typography>
              <Box sx={{ mt: 2 }}>
                {selectedFile && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    Selected: {selectedFile.name}
                  </Alert>
                )}
                
                <Button
                  variant="contained"
                  onClick={handleImport}
                  disabled={!selectedFile || importing}
                  startIcon={<ImportIcon />}
                  fullWidth
                >
                  {importing ? 'Importing...' : 'Import Data'}
                </Button>
                
                {importing && <LinearProgress sx={{ mt: 1 }} />}
              </Box>
            </CardContent>
          </Card>

          {importResult && (
            <Box sx={{ mt: 2 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Import Results
                  </Typography>
                  {importResult.success ? (
                    <Alert severity="success" sx={{ mb: 2 }}>
                      <Typography variant="body2">
                        <strong>🎉 Import completed successfully!</strong><br/>
                        Data has been refreshed automatically. Check the Pipeline or Table view to see your imported opportunities.
                      </Typography>
                    </Alert>
                  ) : (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      Import failed with errors
                    </Alert>
                  )}
                  
                  <Typography variant="body2">
                    • Total rows processed: {importResult.total_rows}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    • New records created: {importResult.imported_count}
                  </Typography>
                  <Typography variant="body2" color="info.main">
                    • Records updated: {importResult.updated_count}
                  </Typography>
                  
                  {(importResult.imported_count > 0 || importResult.updated_count > 0) && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      <Typography variant="body2">
                        💡 <strong>Pro Tip:</strong> Your AI Analytics will automatically update with new insights based on the imported data. 
                        Visit the AI Analytics tab to see predictive analysis of your new opportunities!
                      </Typography>
                    </Alert>
                  )}
                  
                  {importResult.errors.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" color="error">
                        Errors ({importResult.errors.length}):
                      </Typography>
                      <List dense>
                        {importResult.errors.slice(0, 10).map((error, index) => (
                          <ListItem key={index}>
                            <ListItemText 
                              primary={error}
                              primaryTypographyProps={{ variant: 'body2', color: 'error' }}
                            />
                          </ListItem>
                        ))}
                        {importResult.errors.length > 10 && (
                          <ListItem>
                            <ListItemText 
                              primary={`... and ${importResult.errors.length - 10} more errors`}
                              primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                            />
                          </ListItem>
                        )}
                      </List>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ExportImport;
