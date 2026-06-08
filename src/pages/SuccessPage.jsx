import React from 'react';
import { Box, Typography, Button, Container, Paper } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';

const SuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const appData = location.state?.applicationData;

  return (
    <Container maxWidth="sm" sx={{ mt: 10 }}>
      <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 4 }}>
        <CheckCircleOutlinedIcon color="success" sx={{ fontSize: 80, mb: 2 }} />
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Application Submitted Successfully
        </Typography>
        {appData ? (
          <Box sx={{ my: 4, p: 3, bgcolor: '#f1f5f9', borderRadius: 2 }}>
            <Typography variant="subtitle1" color="text.secondary">Application Number</Typography>
            <Typography variant="h5" fontWeight="bold" color="primary">{appData.application_number}</Typography>
            <Typography variant="subtitle2" sx={{ mt: 2 }} color="text.secondary">Date Submitted</Typography>
            <Typography variant="body1">{new Date().toLocaleDateString()}</Typography>
          </Box>
        ) : (
          <Typography variant="body1" sx={{ my: 4 }}>
            Your application has been received.
          </Typography>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button variant="outlined" onClick={() => window.print()}>Print Confirmation</Button>
          <Button variant="contained" onClick={() => navigate('/')}>Back to Home</Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default SuccessPage;
