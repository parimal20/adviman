import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  LinearProgress,
  Alert,
  Stack,
  Chip,
  IconButton
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Download as DownloadIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Close as CloseIcon
} from '@mui/icons-material';

interface BulkUploadProps {
  onClose?: () => void;
}

interface UploadResult {
  success: number;
  failed: number;
  errors: string[];
}

const BulkUpload: React.FC<BulkUploadProps> = ({ onClose }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      setFile(selectedFile);
      setResult(null);
    } else {
      alert('Please select a valid Excel file (.xlsx)');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 300);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/sales/bulk-upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      setProgress(100);
      setTimeout(() => {
        setUploading(false);
        setResult(data);
      }, 500);
    } catch (error) {
      console.error('Upload failed:', error);
      setProgress(100);
      setTimeout(() => {
        setUploading(false);
        setResult({ success: 0, failed: 1, errors: ['Upload failed. Please try again.'] });
      }, 500);
    }

    clearInterval(progressInterval);
  };

  const downloadTemplate = () => {
    // Create a sample template
    const csvContent = "data:text/csv;charset=utf-8," +
      "opportunity_name,company_name,contact_person,contact_email,contact_phone,value_inr,stage,industry,vertical,solution,source,priority,description\n" +
      "Sample Opportunity,Sample Company,John Doe,john@example.com,+91-9876543210,500000,Lead,Technology,Software,Custom Development,Website,High,Sample description for bulk upload";
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "opportunity_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h5" component="h1">
              Bulk Upload Opportunities
            </Typography>
            {onClose && (
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            )}
          </Box>

          <Stack spacing={3}>
            {/* Template Download */}
            <Paper sx={{ p: 2, bgcolor: 'info.light' }}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="subtitle1" color="info.dark">
                    Download Template
                  </Typography>
                  <Typography variant="body2" color="info.dark">
                    Download the Excel template to format your data correctly
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={downloadTemplate}
                  size="small"
                >
                  Download
                </Button>
              </Box>
            </Paper>

            {/* File Upload */}
            <Paper sx={{ p: 3, border: '2px dashed', borderColor: 'grey.300' }}>
              <Box textAlign="center">
                <UploadIcon sx={{ fontSize: 48, color: 'grey.500', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Select Excel File
                </Typography>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  Choose an Excel file (.xlsx) with opportunity data
                </Typography>
                <input
                  type="file"
                  accept=".xlsx"
                  style={{ display: 'none' }}
                  id="file-upload"
                  onChange={handleFileSelect}
                />
                <label htmlFor="file-upload">
                  <Button variant="outlined" component="span" size="large">
                    Choose File
                  </Button>
                </label>
                {file && (
                  <Box mt={2}>
                    <Chip label={file.name} color="primary" />
                  </Box>
                )}
              </Box>
            </Paper>

            {/* Upload Progress */}
            {uploading && (
              <Box>
                <Typography variant="body2" mb={1}>
                  Uploading... {progress}%
                </Typography>
                <LinearProgress variant="determinate" value={progress} />
              </Box>
            )}

            {/* Upload Results */}
            {result && (
              <Paper sx={{ p: 2 }}>
                <Box display="flex" alignItems="center" mb={2}>
                  {result.success > 0 && result.failed === 0 ? (
                    <SuccessIcon color="success" sx={{ mr: 1 }} />
                  ) : (
                    <ErrorIcon color="error" sx={{ mr: 1 }} />
                  )}
                  <Typography variant="h6">
                    Upload Results
                  </Typography>
                </Box>
                
                <Stack direction="row" spacing={2} mb={2}>
                  <Chip 
                    label={`${result.success} Successful`}
                    color="success"
                    size="small"
                  />
                  {result.failed > 0 && (
                    <Chip 
                      label={`${result.failed} Failed`}
                      color="error"
                      size="small"
                    />
                  )}
                </Stack>

                {result.errors.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" mb={1}>
                      Errors:
                    </Typography>
                    {result.errors.map((error, index) => (
                      <Alert key={index} severity="error" sx={{ mb: 1 }}>
                        {error}
                      </Alert>
                    ))}
                  </Box>
                )}
              </Paper>
            )}

            {/* Upload Button */}
            <Box textAlign="center">
              <Button
                variant="contained"
                size="large"
                disabled={!file || uploading}
                onClick={handleUpload}
                startIcon={<UploadIcon />}
              >
                {uploading ? 'Uploading...' : 'Upload Data'}
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};

export default BulkUpload;