import React from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import AdminLayout from '../components/layout/AdminLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', applications: 40 },
  { name: 'Tue', applications: 30 },
  { name: 'Wed', applications: 20 },
  { name: 'Thu', applications: 27 },
  { name: 'Fri', applications: 18 },
  { name: 'Sat', applications: 23 },
  { name: 'Sun', applications: 34 },
];

const StatCard = ({ title, value, color }) => (
  <Paper sx={{ p: 3, borderTop: `4px solid ${color}`, borderRadius: 2 }}>
    <Typography color="text.secondary" gutterBottom>{title}</Typography>
    <Typography variant="h4" fontWeight="bold">{value}</Typography>
  </Paper>
);

const AdminDashboard = () => {
  return (
    <AdminLayout title="Dashboard">
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Applications" value="1,284" color="#3b82f6" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Pending Review" value="45" color="#f59e0b" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Approved for Transfer" value="12" color="#8b5cf6" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Completed" value="1,200" color="#10b981" /></Grid>
      </Grid>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>Weekly Applications</Typography>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="applications" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
           <Paper sx={{ p: 3, borderRadius: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>Recent Activity</Typography>
            <ul style={{ paddingLeft: '20px', color: '#475569' }}>
               <li><Typography variant="body2" sx={{mb: 1}}>Admin approved APP-2026-000123</Typography></li>
               <li><Typography variant="body2" sx={{mb: 1}}>Encoder transferred APP-2026-000120</Typography></li>
               <li><Typography variant="body2" sx={{mb: 1}}>New application APP-2026-000124 received</Typography></li>
            </ul>
          </Paper>
        </Grid>
      </Grid>
    </AdminLayout>
  );
};

export default AdminDashboard;
