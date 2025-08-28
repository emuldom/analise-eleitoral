// components/FileUpload.js
import React from 'react';
import { Button, CircularProgress, Box, Alert, Tooltip } from '@mui/material';
import { CloudUpload, CheckCircle } from '@mui/icons-material';
import { useData } from '../context/DataContext';

const FileUpload = () => {
  const { processCSV, loading, error, data } = useData();
  const fileInputRef = React.useRef(null);
  const [success, setSuccess] = React.useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      processCSV(file);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } else {
      alert('Por favor, selecione um arquivo CSV válido');
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        accept=".csv"
      />
      <Tooltip title={data.length > 0 ? "Atualizar dados" : "Carregar arquivo CSV"}>
        <Button
          variant="contained"
          color="secondary"
          startIcon={success ? <CheckCircle /> : <CloudUpload />}
          onClick={handleUploadClick}
          disabled={loading}
          sx={{ 
            borderRadius: 8,
            px: 3,
            py: 1.2,
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(52, 152, 219, 0.3)',
            '&:hover': { boxShadow: '0 6px 16px rgba(52, 152, 219, 0.4)' },
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : success ? (
            'Dados carregados!'
          ) : (
            data.length > 0 ? 'Atualizar CSV' : 'Upload CSV'
          )}
        </Button>
      </Tooltip>
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            ml: 2, 
            borderRadius: 8,
            py: 0.5,
            px: 1,
          }}
        >
          {error}
        </Alert>
      )}
      {data.length > 0 && !error && !loading && (
        <Box 
          sx={{ 
            ml: 2, 
            display: 'flex', 
            alignItems: 'center',
            backgroundColor: 'rgba(39, 174, 96, 0.1)',
            color: '#27ae60',
            py: 0.5,
            px: 1.5,
            borderRadius: 20,
            fontSize: '0.875rem',
            fontWeight: 500,
          }}
        >
          <CheckCircle sx={{ mr: 0.5, fontSize: 18 }} />
          {data.length} registros carregados
        </Box>
      )}
    </Box>
  );
};

export default FileUpload;