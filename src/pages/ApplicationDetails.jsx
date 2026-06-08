import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Grid, Button, CircularProgress, Alert, Chip, Divider, Stack } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout';
import { supabase } from '../services/supabase';

const ApplicationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();
    
    if (data) setApplication(data);
    setLoading(false);
  };

  const handleUpdateStatus = async (newStatus) => {
    setActionLoading(true);
    const { error } = await supabase
      .from('clients')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id);
    
    if (!error) {
      setApplication({ ...application, status: newStatus });
    }
    setActionLoading(false);
  };

  if (loading) return <AdminLayout title="Application Details"><CircularProgress /></AdminLayout>;
  if (!application) return <AdminLayout title="Application Details"><Alert severity="error">Application not found</Alert></AdminLayout>;

  return (
    <AdminLayout title={`Application Details - ${application.application_number}`}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button variant="outlined" onClick={() => navigate('/admin/applications')}>Back to List</Button>
        <Chip label={application.status.replace(/_/g, ' ')} color="primary" />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Personal Information</Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">First Name</Typography><Typography fontWeight="medium">{application.first_name}</Typography></Grid>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Middle Initial</Typography><Typography fontWeight="medium">{application.middle_initial || '-'}</Typography></Grid>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Last Name</Typography><Typography fontWeight="medium">{application.last_name}</Typography></Grid>
              
              <Grid item xs={12}><Typography variant="body2" color="text.secondary">Address</Typography><Typography fontWeight="medium">{application.address}</Typography></Grid>
              
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Gender</Typography><Typography fontWeight="medium">{application.gender}</Typography></Grid>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Citizenship</Typography><Typography fontWeight="medium">{application.citizenship}</Typography></Grid>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">TIN Number</Typography><Typography fontWeight="medium">{application.tin_number || '-'}</Typography></Grid>
              
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Birthdate</Typography><Typography fontWeight="medium">{application.birthdate}</Typography></Grid>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Contact Number</Typography><Typography fontWeight="medium">{application.contact_number}</Typography></Grid>
              <Grid item xs={12} sm={4}><Typography variant="body2" color="text.secondary">Email Address</Typography><Typography fontWeight="medium">{application.email_address}</Typography></Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Emergency Contact</Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><Typography variant="body2" color="text.secondary">Name</Typography><Typography fontWeight="medium">{application.emergency_name}</Typography></Grid>
              <Grid item xs={12} sm={6}><Typography variant="body2" color="text.secondary">Contact Number</Typography><Typography fontWeight="medium">{application.emergency_contact_number}</Typography></Grid>
              <Grid item xs={12}><Typography variant="body2" color="text.secondary">Address</Typography><Typography fontWeight="medium">{application.emergency_address}</Typography></Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Attachments</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>ID Photo</Typography>
              <img src={application.photo_url} alt="ID Photo" style={{ width: '100%', maxWidth: '200px', borderRadius: '8px' }} />
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>Signature</Typography>
              <img src={application.signature_url} alt="Signature" style={{ width: '100%', maxWidth: '200px', background: '#f1f5f9', padding: '10px' }} />
            </Box>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Actions</Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={2}>
              {application.status === 'PENDING_REVIEW' && (
                <>
                  <Button variant="contained" color="success" disabled={actionLoading} onClick={() => handleUpdateStatus('APPROVED_FOR_TRANSFER')}>Approve for Transfer</Button>
                  <Button variant="outlined" color="error" disabled={actionLoading} onClick={() => handleUpdateStatus('REJECTED')}>Reject</Button>
                </>
              )}
              {application.status === 'APPROVED_FOR_TRANSFER' && (
                <Button variant="contained" color="primary" onClick={() => navigate('/admin/transfer-queue')}>Go to Transfer Queue</Button>
              )}
              {application.status === 'TRANSFERRED' && (
                <Button variant="contained" color="success" disabled={actionLoading} onClick={() => handleUpdateStatus('COMPLETED')}>Mark as Completed</Button>
              )}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </AdminLayout>
  );
};

export default ApplicationDetails;
