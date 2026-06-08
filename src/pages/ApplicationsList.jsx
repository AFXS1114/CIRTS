import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Typography, Chip, Box, TextField, MenuItem } from '@mui/material';
import AdminLayout from '../components/layout/AdminLayout';
import { supabase } from '../services/supabase';
import { useNavigate } from 'react-router-dom';

const ApplicationsList = () => {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    // In a real app we add pagination and filters via Supabase queries
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setApplications(data);
  };

  const getStatusColor = (status) => {
    const map = {
      'PENDING_REVIEW': 'warning',
      'APPROVED_FOR_TRANSFER': 'secondary',
      'TRANSFERRED': 'info',
      'COMPLETED': 'success',
      'REJECTED': 'error'
    };
    return map[status] || 'default';
  };

  const filteredApps = applications.filter(app => 
    (app.first_name + ' ' + app.last_name).toLowerCase().includes(search.toLowerCase()) ||
    app.application_number?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Applications">
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <TextField 
            label="Search by Name or App Number" 
            variant="outlined" 
            size="small" 
            sx={{ width: 300 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{fontWeight: 'bold'}}>Application No.</TableCell>
                <TableCell sx={{fontWeight: 'bold'}}>Full Name</TableCell>
                <TableCell sx={{fontWeight: 'bold'}}>Birthdate</TableCell>
                <TableCell sx={{fontWeight: 'bold'}}>Date Submitted</TableCell>
                <TableCell sx={{fontWeight: 'bold'}}>Status</TableCell>
                <TableCell sx={{fontWeight: 'bold'}}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredApps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>{app.application_number}</TableCell>
                  <TableCell>{app.first_name} {app.last_name}</TableCell>
                  <TableCell>{app.birthdate}</TableCell>
                  <TableCell>{new Date(app.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip label={app.status.replace(/_/g, ' ')} color={getStatusColor(app.status)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Button size="small" variant="outlined" onClick={() => navigate(`/admin/applications/${app.id}`)}>View</Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredApps.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">No applications found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </AdminLayout>
  );
};

export default ApplicationsList;
