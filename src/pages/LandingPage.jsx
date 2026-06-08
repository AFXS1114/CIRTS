import React from 'react';
import { Box, Button, Typography, Container, Stack, Paper, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper elevation={1} sx={{ p: 2, borderRadius: 0 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight="bold" color="primary">
            COMPANY LOGO
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button variant="outlined" onClick={() => navigate('/admin/login')}>
              Admin Login
            </Button>
            <Button variant="contained" onClick={() => navigate('/register')}>
              Apply for ID
            </Button>
          </Stack>
        </Container>
      </Paper>

      {/* Hero Section */}
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #e0e7ff 0%, #f8fafc 100%)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" color="text.primary" gutterBottom>
                ONLINE ID REGISTRATION SYSTEM
              </Typography>
              <Typography variant="h6" color="text.secondary" paragraph>
                Apply for your identification card online and avoid long registration queues.
              </Typography>
              <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
                <Button variant="contained" size="large" onClick={() => navigate('/register')}>
                  APPLY FOR ID
                </Button>
                <Button variant="outlined" size="large" onClick={() => navigate('/admin/login')}>
                  ADMIN LOGIN
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
               <Box sx={{ p: 4, bgcolor: 'white', borderRadius: 4, boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' }}>
                  <Typography variant="h5" gutterBottom fontWeight="bold">Features</Typography>
                  <ul style={{ paddingLeft: '20px', color: '#475569', lineHeight: '2' }}>
                    <li>Easy Online Registration</li>
                    <li>Faster Processing</li>
                    <li>Secure Data Submission</li>
                    <li>Upload Photo and Signature</li>
                  </ul>
               </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#0f172a', color: 'white', p: 3, mt: 'auto' }}>
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2">Privacy Notice</Typography>
          <Typography variant="body2">&copy; 2026 Company Name. All rights reserved.</Typography>
          <Typography variant="body2">Contact Information</Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
