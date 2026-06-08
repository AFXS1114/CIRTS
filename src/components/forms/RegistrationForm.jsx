import React, { useState } from 'react';
import {
  Box, Container, Paper, Typography, TextField, Grid, Button,
  MenuItem, Checkbox, FormControlLabel, CircularProgress, Alert
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import imageCompression from 'browser-image-compression';
import { supabase } from '../../services/supabase';
import { useNavigate } from 'react-router-dom';

const RegistrationForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [signaturePreview, setSignaturePreview] = useState(null);
  const [compressedPhoto, setCompressedPhoto] = useState(null);
  const [compressedSignature, setCompressedSignature] = useState(null);

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm();

  // Mirror main address to emergency address whenever it changes
  const mainAddress = watch('address');
  React.useEffect(() => {
    if (mainAddress) {
      setValue('emergency_address', mainAddress);
    }
  }, [mainAddress, setValue]);

  const handleImageUpload = async (event, type) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const options = {
        maxSizeMB: type === 'photo' ? 0.15 : 0.05,
        maxWidthOrHeight: type === 'photo' ? 300 : 800,
        useWebWorker: true,
        fileType: type === 'photo' ? 'image/jpeg' : 'image/png'
      };
      const compressedFile = await imageCompression(file, options);
      const previewUrl = URL.createObjectURL(compressedFile);
      if (type === 'photo') {
        setCompressedPhoto(compressedFile);
        setPhotoPreview(previewUrl);
      } else {
        setCompressedSignature(compressedFile);
        setSignaturePreview(previewUrl);
      }
    } catch (err) {
      console.error(err);
      setError(`Error compressing ${type}. Please try another file.`);
    }
  };

  const uploadToStorage = async (file, bucket, prefix) => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const ext = file.type === 'image/jpeg' ? 'jpg' : 'png';
    const filePath = `${year}/${month}/${prefix}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(filePath, file);
    if (error) throw error;
    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return publicData.publicUrl;
  };

  const onSubmit = async (data) => {
    if (!compressedPhoto || !compressedSignature) {
      setError('Please upload both photo and signature.');
      return;
    }
    if (!data.declaration) {
      setError('You must certify the declaration.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const photoUrl = await uploadToStorage(compressedPhoto, 'photos', 'photo');
      const signatureUrl = await uploadToStorage(compressedSignature, 'signatures', 'signature');
      const toUpper = (str) => (typeof str === 'string' ? str.toUpperCase() : str);
      const clientData = {
        first_name: toUpper(data.first_name),
        middle_initial: toUpper(data.middle_initial),
        last_name: toUpper(data.last_name),
        address: toUpper(data.address),
        gender: toUpper(data.gender),
        citizenship: toUpper(data.citizenship),
        tin_number: toUpper(data.tin_number) || null,
        birthdate: data.birthdate,
        contact_number: data.contact_number,
        email_address: data.email_address || null,
        emergency_name: toUpper(data.emergency_name),
        emergency_address: toUpper(data.emergency_address),
        emergency_contact_number: data.emergency_contact_number,
        photo_url: photoUrl,
        signature_url: signatureUrl,
        status: 'PENDING_REVIEW'
      };
      const { data: resultData, error: insertError } = await supabase
        .from('clients')
        .insert([clientData])
        .select()
        .single();
      if (insertError) throw insertError;
      navigate('/success', { state: { applicationData: resultData } });
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  const inputSx = { '& input': { textTransform: 'uppercase' } };

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <Paper elevation={2} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom color="primary">
            Client ID Registration
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Please fill out all required information carefully. Fields marked with * are required.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)}>

            {/* ─── SECTION 1: Personal Information ─── */}
            <Typography variant="h6" sx={{ mt: 4, mb: 2, borderBottom: '2px solid #e2e8f0', pb: 1, color: 'primary.main' }}>
              Section 1: Personal Information
            </Typography>
            <Grid container spacing={2}>

              {/* Row 1: First Name (5) | Middle Initial (2) | Last Name (5) */}
              <Grid item xs={12} sm={5}>
                <Controller
                  name="first_name" control={control}
                  rules={{ required: 'First Name is required' }}
                  render={({ field }) => (
                    <TextField {...field} label="First Name *" fullWidth size="small" sx={inputSx}
                      error={!!errors.first_name} helperText={errors.first_name?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={2}>
                <Controller
                  name="middle_initial" control={control}
                  rules={{ maxLength: { value: 1, message: 'Max 1 character' } }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="M.I."
                      fullWidth size="small" sx={inputSx}
                      inputProps={{ maxLength: 1 }}
                      error={!!errors.middle_initial}
                      helperText={errors.middle_initial?.message}
                      onChange={(e) => field.onChange(e.target.value.slice(0, 1))}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <Controller
                  name="last_name" control={control}
                  rules={{ required: 'Last Name is required' }}
                  render={({ field }) => (
                    <TextField {...field} label="Last Name *" fullWidth size="small" sx={inputSx}
                      error={!!errors.last_name} helperText={errors.last_name?.message} />
                  )}
                />
              </Grid>

              {/* Row 2: Complete Address (full width) */}
              <Grid item xs={12}>
                <Controller
                  name="address" control={control}
                  rules={{ required: 'Address is required' }}
                  render={({ field }) => (
                    <TextField {...field} label="Complete Address *" fullWidth size="small"
                      multiline rows={2}
                      sx={{ '& textarea': { textTransform: 'uppercase' } }}
                      error={!!errors.address} helperText={errors.address?.message} />
                  )}
                />
              </Grid>

              {/* Row 3: Gender (3) | Citizenship (4) | Birthdate (5) */}
              <Grid item xs={12} sm={3}>
                <Controller
                  name="gender" control={control}
                  rules={{ required: 'Gender is required' }}
                  render={({ field }) => (
                    <TextField {...field} select label="Gender *" fullWidth size="small"
                      error={!!errors.gender} helperText={errors.gender?.message}>
                      <MenuItem value="MALE">MALE</MenuItem>
                      <MenuItem value="FEMALE">FEMALE</MenuItem>
                      <MenuItem value="OTHER">OTHER</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="citizenship" control={control}
                  rules={{ required: 'Citizenship is required' }}
                  render={({ field }) => (
                    <TextField {...field} label="Citizenship *" fullWidth size="small" sx={inputSx}
                      error={!!errors.citizenship} helperText={errors.citizenship?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <Controller
                  name="birthdate" control={control}
                  rules={{ required: 'Birthdate is required' }}
                  render={({ field }) => (
                    <TextField {...field} type="date" label="Birthdate *"
                      InputLabelProps={{ shrink: true }} fullWidth size="small"
                      error={!!errors.birthdate} helperText={errors.birthdate?.message} />
                  )}
                />
              </Grid>

              {/* Row 4: TIN (4) | Contact Number (4) | Email (4) */}
              <Grid item xs={12} sm={4}>
                <Controller
                  name="tin_number" control={control}
                  render={({ field }) => (
                    <TextField {...field} label="TIN Number" fullWidth size="small" sx={inputSx}
                      placeholder="Optional" />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="contact_number" control={control}
                  rules={{
                    required: 'Contact Number is required',
                    minLength: { value: 11, message: 'Must be exactly 11 digits' },
                    maxLength: { value: 11, message: 'Must be exactly 11 digits' },
                    pattern: { value: /^[0-9]+$/, message: 'Numbers only' }
                  }}
                  render={({ field }) => (
                    <TextField {...field} label="Contact Number *" fullWidth size="small"
                      inputProps={{ maxLength: 11 }}
                      error={!!errors.contact_number} helperText={errors.contact_number?.message || '11 digits'}
                      onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 11))}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="email_address" control={control}
                  rules={{ pattern: { value: /^\S+@\S+\.\S+$/i, message: 'Invalid email format' } }}
                  render={({ field }) => (
                    <TextField {...field} type="email" label="Email Address" fullWidth size="small"
                      placeholder="Optional"
                      error={!!errors.email_address} helperText={errors.email_address?.message} />
                  )}
                />
              </Grid>

            </Grid>

            {/* ─── SECTION 2: Emergency Contact ─── */}
            <Typography variant="h6" sx={{ mt: 5, mb: 2, borderBottom: '2px solid #e2e8f0', pb: 1, color: 'primary.main' }}>
              Section 2: Emergency Contact
            </Typography>
            <Grid container spacing={2}>

              {/* Row 1: Name (7) | Contact Number (5) */}
              <Grid item xs={12} sm={7}>
                <Controller
                  name="emergency_name" control={control}
                  rules={{ required: 'Emergency Contact Name is required' }}
                  render={({ field }) => (
                    <TextField {...field} label="Contact Person Name *" fullWidth size="small" sx={inputSx}
                      error={!!errors.emergency_name} helperText={errors.emergency_name?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <Controller
                  name="emergency_contact_number" control={control}
                  rules={{
                    required: 'Emergency Contact Number is required',
                    minLength: { value: 11, message: 'Must be exactly 11 digits' },
                    maxLength: { value: 11, message: 'Must be exactly 11 digits' },
                    pattern: { value: /^[0-9]+$/, message: 'Numbers only' }
                  }}
                  render={({ field }) => (
                    <TextField {...field} label="Contact Number *" fullWidth size="small"
                      inputProps={{ maxLength: 11 }}
                      error={!!errors.emergency_contact_number} helperText={errors.emergency_contact_number?.message || '11 digits'}
                      onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 11))}
                    />
                  )}
                />
              </Grid>

              {/* Row 2: Address (auto-mirrored from main address) */}
              <Grid item xs={12}>
                <Controller
                  name="emergency_address" control={control}
                  rules={{ required: 'Emergency Address is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Contact Person Address *"
                      fullWidth size="small"
                      multiline rows={2}
                      sx={{ '& textarea': { textTransform: 'uppercase' } }}
                      error={!!errors.emergency_address}
                      helperText={errors.emergency_address?.message || 'Auto-filled from your address above. You may change if different.'}
                    />
                  )}
                />
              </Grid>

            </Grid>

            {/* ─── SECTION 3 & 4: Photo & Signature ─── */}
            <Typography variant="h6" sx={{ mt: 5, mb: 2, borderBottom: '2px solid #e2e8f0', pb: 1, color: 'primary.main' }}>
              Section 3 & 4: Photo & Signature
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box sx={{ border: '2px dashed #cbd5e1', p: 3, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                  <Typography variant="subtitle2" gutterBottom fontWeight="bold">ID PHOTO *</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    Max 5MB · JPG or PNG · Will be compressed to ≤150KB
                  </Typography>
                  <Button variant="outlined" component="label" size="small" sx={{ mt: 1 }}>
                    Choose Photo
                    <input type="file" hidden accept="image/jpeg, image/png" onChange={(e) => handleImageUpload(e, 'photo')} />
                  </Button>
                  {photoPreview && (
                    <Box sx={{ mt: 2 }}>
                      <img src={photoPreview} alt="Photo Preview" style={{ maxWidth: '120px', borderRadius: '8px', border: '2px solid #e2e8f0' }} />
                      <Typography variant="caption" display="block" color="success.main" sx={{ mt: 0.5 }}>
                        ✓ Compressed: {(compressedPhoto?.size / 1024).toFixed(1)} KB
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ border: '2px dashed #cbd5e1', p: 3, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                  <Typography variant="subtitle2" gutterBottom fontWeight="bold">SIGNATURE *</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    Max 2MB · PNG preferred · Will be compressed to ≤50KB
                  </Typography>
                  <Button variant="outlined" component="label" size="small" sx={{ mt: 1 }}>
                    Choose Signature
                    <input type="file" hidden accept="image/jpeg, image/png" onChange={(e) => handleImageUpload(e, 'signature')} />
                  </Button>
                  {signaturePreview && (
                    <Box sx={{ mt: 2 }}>
                      <img src={signaturePreview} alt="Signature Preview" style={{ maxWidth: '180px', background: '#f8fafc', padding: '8px', border: '1px solid #e2e8f0' }} />
                      <Typography variant="caption" display="block" color="success.main" sx={{ mt: 0.5 }}>
                        ✓ Compressed: {(compressedSignature?.size / 1024).toFixed(1)} KB
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Grid>
            </Grid>

            {/* ─── SECTION 5: Declaration ─── */}
            <Box sx={{ mt: 5, p: 3, bgcolor: '#f1f5f9', borderRadius: 2, border: '1px solid #e2e8f0' }}>
              <Controller name="declaration" control={control} defaultValue={false} render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} color="primary" />}
                  label={<Typography variant="body2" fontWeight="bold">I certify that all information provided is true and correct.</Typography>}
                />
              )} />
            </Box>

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button onClick={() => navigate('/')} disabled={loading} variant="outlined" color="inherit">
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                disabled={loading || !compressedPhoto || !compressedSignature}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Submit Application'}
              </Button>
            </Box>

          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default RegistrationForm;
