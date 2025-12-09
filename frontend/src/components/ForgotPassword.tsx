import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import axios from 'axios';

const steps = ['Enter Email', 'Verify OTP', 'Reset Password'];

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await axios.post('http://localhost:8080/api/auth/forgot-password', { email });
      setSuccess('OTP has been sent to your email!');
      setTimeout(() => {
        setActiveStep(1);
        setSuccess('');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please check your email.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('OTP must be 6 digits');
      return;
    }
    setError('');
    setActiveStep(2);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await axios.post('http://localhost:8080/api/auth/reset-password', {
        email,
        otp,
        newPassword,
      });
      setSuccess('Password reset successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setError('');
    setSuccess('');
    if (activeStep === 0) {
      navigate('/');
    } else {
      setActiveStep((prev) => prev - 1);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        padding: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            padding: 4,
            borderRadius: 3,
            background: 'white',
          }}
        >
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #000000 0%, #4a4a4a 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: 3,
            }}
          >
            Reset Password
          </Typography>

          <Stepper activeStep={activeStep} sx={{ marginBottom: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ marginBottom: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ marginBottom: 2 }}>
              {success}
            </Alert>
          )}

          {/* Step 1: Enter Email */}
          {activeStep === 0 && (
            <Box component="form" onSubmit={handleSendOtp}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                margin="normal"
                autoFocus
              />
              <Box sx={{ display: 'flex', gap: 2, marginTop: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleBack}
                  sx={{ color: '#000', borderColor: '#000' }}
                >
                  Back to Login
                </Button>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(135deg, #000000 0%, #2d2d2d 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #2d2d2d 0%, #4a4a4a 100%)',
                    },
                  }}
                >
                  {loading ? <CircularProgress size={24} /> : 'Send OTP'}
                </Button>
              </Box>
            </Box>
          )}

          {/* Step 2: Verify OTP */}
          {activeStep === 1 && (
            <Box component="form" onSubmit={handleVerifyOtp}>
              <Typography variant="body2" sx={{ marginBottom: 2, textAlign: 'center' }}>
                Enter the 6-digit OTP sent to <strong>{email}</strong>
              </Typography>
              <TextField
                fullWidth
                label="OTP Code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                margin="normal"
                autoFocus
                inputProps={{ maxLength: 6 }}
              />
              <Box sx={{ display: 'flex', gap: 2, marginTop: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleBack}
                  sx={{ color: '#000', borderColor: '#000' }}
                >
                  Back
                </Button>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  sx={{
                    background: 'linear-gradient(135deg, #000000 0%, #2d2d2d 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #2d2d2d 0%, #4a4a4a 100%)',
                    },
                  }}
                >
                  Verify OTP
                </Button>
              </Box>
            </Box>
          )}

          {/* Step 3: Reset Password */}
          {activeStep === 2 && (
            <Box component="form" onSubmit={handleResetPassword}>
              <TextField
                fullWidth
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                margin="normal"
                autoFocus
              />
              <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                margin="normal"
              />
              <Box sx={{ display: 'flex', gap: 2, marginTop: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleBack}
                  disabled={loading}
                  sx={{ color: '#000', borderColor: '#000' }}
                >
                  Back
                </Button>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(135deg, #000000 0%, #2d2d2d 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #2d2d2d 0%, #4a4a4a 100%)',
                    },
                  }}
                >
                  {loading ? <CircularProgress size={24} /> : 'Reset Password'}
                </Button>
              </Box>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
