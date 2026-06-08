import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Typography, Chip, Box, Snackbar, Alert } from '@mui/material';
import AdminLayout from '../components/layout/AdminLayout';
import { supabase } from '../services/supabase';
import axios from 'axios';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

const TransferQueue = () => {
  const [applications, setApplications] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('status', 'APPROVED_FOR_TRANSFER')
      .order('created_at', { ascending: true });

    if (data) setApplications(data);
  };

  const handleTransfer = async (app) => {
    setLoadingId(app.id);
    try {
      // Send to local Python API
      const res = await axios.post('http://localhost:5001/transfer', app);

      if (res.data.message) {
        setToast({ open: true, message: `Successfully transferred ${app.application_number}`, severity: 'success' });

        // Update Supabase status
        await supabase
          .from('clients')
          .update({ status: 'TRANSFERRED' })
          .eq('id', app.id);

        fetchApplications();
      }
    } catch (err) {
      console.error(err);
      setToast({
        open: true,
        message: err.response?.data?.detail || "Failed to connect to Automation Agent. Ensure it's running.",
        severity: 'error'
      });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <AdminLayout title="Transfer Queue">
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="body1" color="text.secondary" paragraph>
          These applications have been approved and are awaiting transfer to the local VB.NET system.
          Make sure the VB.NET "personal information record" window is open before clicking Transfer.
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Application No.</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Full Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Date Approved</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>{app.application_number}</TableCell>
                  <TableCell>{app.first_name} {app.last_name}</TableCell>
                  <TableCell>{new Date(app.updated_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="contained"
                      color="primary"
                      startIcon={<PlayArrowIcon />}
                      onClick={() => handleTransfer(app)}
                      disabled={loadingId === app.id}
                    >
                      {loadingId === app.id ? 'Transferring...' : 'Transfer'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {applications.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center">No applications ready for transfer.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Snackbar open={toast.open} autoHideDuration={6000} onClose={() => setToast({ ...toast, open: false })}>
        <Alert onClose={() => setToast({ ...toast, open: false })} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </AdminLayout>
  );
};

export default TransferQueue;
