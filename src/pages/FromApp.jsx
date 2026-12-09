import React, { useEffect, useState } from 'react';
import {
  Paper,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  Chip,
  Box,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  CircularProgress,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  TablePagination,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import PhotoIcon from '@mui/icons-material/Photo';
import PrintIcon from '@mui/icons-material/Print';
import AdminLayout from '../components/layout/AdminLayout';
import { supabase } from '../services/supabase';

const FromApp = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  
  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Dialog controls
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openBatchDelete, setOpenBatchDelete] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [formData, setFormData] = useState({
    client_type: 'New',
    full_name: '',
    photo_url: '',
    af_url: '',
    sign_url: '',
    remarks: '',
  });

  // Image preview modal
  const [imagePreview, setImagePreview] = useState({ open: false, url: '', label: '' });

  // Notifications
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('aydi_clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      showNotification('Failed to fetch clients: ' + error.message, 'error');
    } else {
      setClients(data || []);
      setSelectedIds([]); // Clear selection on reload
    }
    setLoading(false);
  };

  const showNotification = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Download helper
  const handleDownload = async (url, fieldName, clientName) => {
    if (!url) {
      showNotification('No URL provided for this file', 'warning');
      return;
    }
    const cleanName = clientName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const extension = url.split('.').pop().split(/[?#]/)[0] || 'png';
    const filename = `${cleanName}_${fieldName}.${extension}`;

    try {
      showNotification('Starting download...', 'info');
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
      showNotification('Downloaded successfully!', 'success');
    } catch (err) {
      console.warn('CORS restriction or download error. Opening file in new tab.', err);
      // Fallback
      window.open(url, '_blank');
      showNotification('Opening file in a new tab for download', 'info');
    }
  };

  // Delete flow
  const handleOpenDelete = (client) => {
    setSelectedClient(client);
    setOpenDelete(true);
  };

  const handleDelete = async () => {
    if (!selectedClient) return;
    const { data, error } = await supabase
      .from('aydi_clients')
      .delete()
      .eq('id', selectedClient.id)
      .select();

    if (error) {
      showNotification('Failed to delete record: ' + error.message, 'error');
    } else if (!data || data.length === 0) {
      showNotification('Delete failed. No records were deleted. Please check database Row-Level Security (RLS) policies.', 'warning');
    } else {
      showNotification('Record deleted successfully');
      fetchClients();
    }
    setOpenDelete(false);
    setSelectedClient(null);
  };

  // Batch Delete flow
  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    const { data, error } = await supabase
      .from('aydi_clients')
      .delete()
      .in('id', selectedIds)
      .select();

    if (error) {
      showNotification('Failed to delete records: ' + error.message, 'error');
    } else if (!data || data.length === 0) {
      showNotification('Delete failed. No records were deleted. Please check database Row-Level Security (RLS) policies.', 'warning');
    } else {
      showNotification(`${data.length} records deleted successfully`);
      fetchClients();
    }
    setOpenBatchDelete(false);
  };

  // Edit flow
  const handleOpenEdit = (client) => {
    setSelectedClient(client);
    setFormData({
      client_type: client.client_type,
      full_name: client.full_name,
      photo_url: client.photo_url || '',
      af_url: client.af_url || '',
      sign_url: client.sign_url || '',
      remarks: client.remarks || '',
    });
    setOpenEdit(true);
  };

  const handleEditSubmit = async () => {
    if (!formData.full_name || !formData.af_url) {
      showNotification('Full name and Application Form URL are required', 'warning');
      return;
    }

    const { error } = await supabase
      .from('aydi_clients')
      .update({
        client_type: formData.client_type,
        full_name: formData.full_name,
        photo_url: formData.photo_url || null,
        af_url: formData.af_url,
        sign_url: formData.sign_url || null,
        remarks: formData.remarks || null,
      })
      .eq('id', selectedClient.id);

    if (error) {
      showNotification('Failed to update record: ' + error.message, 'error');
    } else {
      showNotification('Record updated successfully');
      fetchClients();
      setOpenEdit(false);
      setSelectedClient(null);
    }
  };

  const handleMarkAsPrinted = async (client) => {
    const nextStatus = !client.is_printed;
    const { error } = await supabase
      .from('aydi_clients')
      .update({ is_printed: nextStatus })
      .eq('id', client.id);

    if (error) {
      showNotification('Failed to update printed status: ' + error.message, 'error');
    } else {
      showNotification(`Record marked as ${nextStatus ? 'printed' : 'unprinted'} successfully`);
      fetchClients();
    }
  };

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const filteredClients = clients.filter(client =>
    client.full_name.toLowerCase().includes(search.toLowerCase()) ||
    client.client_type.toLowerCase().includes(search.toLowerCase())
  );

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredClients.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };


  const renderImageCell = (url, label, clientName) => {
    if (!url) return <Typography variant="caption" color="text.secondary">No Image</Typography>;
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Tooltip title={`View ${label}`}>
          <Box
            component="img"
            src={url}
            alt={label}
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
            }}
            sx={{
              width: 45,
              height: 45,
              borderRadius: 1,
              objectFit: 'cover',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'scale(1.15)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
              },
            }}
            onClick={() => setImagePreview({ open: true, url, label })}
          />
        </Tooltip>
        <Tooltip title={`Download ${label}`}>
          <IconButton size="small" onClick={() => handleDownload(url, label.toLowerCase().replace(/\s+/g, '_'), clientName)} color="primary">
            <DownloadIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    );
  };

  return (
    <AdminLayout title="From App">
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" fontWeight="bold">Clients Registered from App</Typography>
            {selectedIds.length > 0 && (
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                size="small"
                onClick={() => setOpenBatchDelete(true)}
              >
                Delete Selected ({selectedIds.length})
              </Button>
            )}
          </Box>
          <TextField
            label="Search by Name or Type"
            variant="outlined"
            size="small"
            sx={{ width: 300 }}
            value={search}
            onChange={handleSearchChange}
          />
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8fafc' }}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={selectedIds.length > 0 && selectedIds.length < filteredClients.length}
                        checked={filteredClients.length > 0 && selectedIds.length === filteredClients.length}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Date Registered</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Client Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Full Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Photo</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Application Form</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Signature</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredClients
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((client) => {
                      const isItemSelected = selectedIds.includes(client.id);
                      return (
                        <TableRow key={client.id} hover selected={isItemSelected}>
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={isItemSelected}
                              onChange={() => handleSelectRow(client.id)}
                            />
                          </TableCell>
                          <TableCell>{new Date(client.created_at).toLocaleString()}</TableCell>
                          <TableCell>
                            <Chip
                              label={client.client_type}
                              color={client.client_type === 'New' ? 'primary' : 'secondary'}
                              size="small"
                              sx={{ fontWeight: 'medium' }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 'medium' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {client.full_name}
                              {client.is_printed && (
                                <Chip
                                  label="Printed"
                                  color="success"
                                  size="small"
                                  variant="outlined"
                                  sx={{ height: 20, fontSize: '0.7rem' }}
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>{renderImageCell(client.photo_url, 'Photo', client.full_name)}</TableCell>
                          <TableCell>{renderImageCell(client.af_url, 'App Form', client.full_name)}</TableCell>
                          <TableCell>{renderImageCell(client.sign_url, 'Signature', client.full_name)}</TableCell>
                          <TableCell align="right">
                            <Tooltip title={client.is_printed ? "Mark as Unprinted" : "Mark as Printed"}>
                              <IconButton onClick={() => handleMarkAsPrinted(client)} color={client.is_printed ? "success" : "default"} size="small" sx={{ mr: 1 }}>
                                <PrintIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit Record">
                              <IconButton onClick={() => handleOpenEdit(client)} color="primary" size="small" sx={{ mr: 1 }}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Record">
                              <IconButton onClick={() => handleOpenDelete(client)} color="error" size="small">
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  {filteredClients.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">No client records found.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50]}
              component="div"
              count={filteredClients.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>



      {/* Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Edit Client Record</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="client-type-label">Client Type</InputLabel>
              <Select
                labelId="client-type-label"
                name="client_type"
                value={formData.client_type}
                label="Client Type"
                onChange={handleFormChange}
              >
                <MenuItem value="New">New</MenuItem>
                <MenuItem value="Renewal">Renewal</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Full Name"
              name="full_name"
              value={formData.full_name}
              onChange={handleFormChange}
              fullWidth
              size="small"
              required
            />

            <TextField
              label="Photo URL"
              name="photo_url"
              value={formData.photo_url}
              onChange={handleFormChange}
              fullWidth
              size="small"
            />

            <TextField
              label="Application Form URL"
              name="af_url"
              value={formData.af_url}
              onChange={handleFormChange}
              fullWidth
              size="small"
              required
            />

            <TextField
              label="Signature URL"
              name="sign_url"
              value={formData.sign_url}
              onChange={handleFormChange}
              fullWidth
              size="small"
            />

            <TextField
              label="Remarks"
              name="remarks"
              value={formData.remarks}
              onChange={handleFormChange}
              fullWidth
              size="small"
              multiline
              minRows={2}
              maxRows={4}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained" color="primary">Save Changes</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Delete Record</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the record for <strong>{selectedClient?.full_name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Batch Delete Confirmation Dialog */}
      <Dialog open={openBatchDelete} onClose={() => setOpenBatchDelete(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Batch Delete Records</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the <strong>{selectedIds.length} selected</strong> records? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenBatchDelete(false)}>Cancel</Button>
          <Button onClick={handleBatchDelete} variant="contained" color="error">Delete All</Button>
        </DialogActions>
      </Dialog>


      {/* Image Preview Modal */}
      <Modal
        open={imagePreview.open}
        onClose={() => setImagePreview({ open: false, url: '', label: '' })}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            outline: 'none',
            maxWidth: '90vw',
            maxHeight: '90vh',
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', px: 1, py: 0.5 }}>
            <Typography variant="subtitle1" fontWeight="bold">{imagePreview.label}</Typography>
            <Box>
              <Tooltip title="Download">
                <IconButton size="small" color="primary" onClick={() => handleDownload(imagePreview.url, imagePreview.label.toLowerCase().replace(/\s+/g, '_'), 'image')}>
                  <DownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Close">
                <IconButton size="small" onClick={() => setImagePreview({ open: false, url: '', label: '' })}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          <Box
            component="img"
            src={imagePreview.url}
            alt={imagePreview.label}
            sx={{
              maxWidth: '85vw',
              maxHeight: '80vh',
              objectFit: 'contain',
              borderRadius: 1,
            }}
          />
        </Box>
      </Modal>

      {/* Notifications */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </AdminLayout>
  );
};

export default FromApp;
