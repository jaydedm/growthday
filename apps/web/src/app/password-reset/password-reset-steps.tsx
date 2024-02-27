'use client';

import { useState, ReactNode } from 'react';
import {
  type ResetPasswordOutput,
  confirmResetPassword,
  resetPassword,
  signUp
} from 'aws-amplify/auth';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Step from '@mui/material/Step';
import Stepper from '@mui/material/Stepper';
import StepLabel from '@mui/material/StepLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import navigate from '../actions/navigate';

const steps = ["Send Recovery Email", "Enter Code", "Select New Password"];

export default function PasswordResetSteps() {
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [skipped, setSkipped] = useState(new Set<number>());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [confirmCode, setConfirmCode] = useState<string>('');

  const isStepOptional = (step: number) => {
    switch (step) {
      default:
        return false;
    }
  };

  const isStepSkipped = (step: number) => {
    return skipped.has(step);
  };

  const handleNext = () => {
    let newSkipped = skipped;
    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values());
      newSkipped.delete(activeStep);
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);
    setErrorMessage(null);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
    setErrorMessage(null);
  }

  const handleSkip = () => {
    if (!isStepOptional(activeStep)) {
      throw new Error("You can't skip a step that isn't optional.");
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped((prevSkipped) => {
      const newSkipped = new Set(prevSkipped.values());
      newSkipped.add(activeStep);
      return newSkipped;
    });
  };

  const handleResetPassword = async () => {
    try {
      const output = await resetPassword({ username: email });
      handleResetPasswordNextSteps(output);
      handleNext();
    } catch (e: any) {
      setErrorMessage(e.message);
    }
  }

  const handleResetPasswordNextSteps = (output: ResetPasswordOutput) => {
    const { nextStep } = output;
    switch (nextStep.resetPasswordStep) {
      case 'CONFIRM_RESET_PASSWORD_WITH_CODE':
        const codeDeliveryDetails = nextStep.codeDeliveryDetails;
        console.log(
          `Confirmation code was sent to ${codeDeliveryDetails.deliveryMedium}`
        );
        // Collect the confirmation code from the user and pass to confirmResetPassword.
        break;
      case 'DONE':
        console.log('Successfully reset password.');
        break;
    }
  }

  const handleConfirmResetPassword = async () => {
    try {
      setErrorMessage(null);
      await confirmResetPassword({ username: email, confirmationCode: confirmCode!, newPassword: password });
      handleNext();
    } catch (e: any) {
      setErrorMessage(e.message);
    }
  } 

  if (isLoading) {
    return <Typography variant="h5" component="h1">Loading...</Typography>
  }

  const stepper = steps.map((label, idx) => {
    const stepProps: { completed?: boolean } = {};
    const labelProps: {
      optional?: ReactNode;
    } = {};
    if (isStepOptional(idx)) {
      labelProps.optional = (
        <Typography variant="caption">Optional</Typography>
      );
    }
    if (isStepSkipped(idx)) {
      stepProps.completed = false;
    }
    return (
      <Step key={label} {...stepProps}>
        <StepLabel {...labelProps}>{label}</StepLabel>
      </Step>
    );
  });

  const hasCompletedSteps = activeStep === steps.length;

  return (
    <Box
      sx={{
        display: 'flex',
        height: { xs: 'calc(100vh - 48px)', sm: 'calc(100vh - 64px)' },
        flexDirection: 'column',
      }}
    >
      {/* Desktop Width Stepper */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          width: '100%',
          display: {
            xs: 'none',
            md: 'block'
          },
          borderBottom: '1px solid #DDD'
        }}
      >
        <Stepper activeStep={activeStep}>
          {stepper}
        </Stepper>
      </Paper>

      {/** 
       * Step Content Tile
       * Will display as a centered tile in medium screen width and larger.
       * Will display as a full width tile positioned at flex start if in xs or small screen width. 
      */}
      <Box
        sx={{
          display: 'flex',
          flexGrow: 1,
          flexDirection: 'column',
          justifyContent: {
            xs: 'start',
            md: 'center'
          },
          alignItems: {
            xs: 'start',
            md: 'center'
          }
        }}
      >
        <Paper
          sx={{
            p: 3,
            width: {
              xs: '100%',
              md: '500px'
            },
            flexGrow: {
              xs: 1,
              md: 0
            }
          }}
        >
          {/* Step Title */}

          {!hasCompletedSteps && (
            <Typography
              variant="h6"
              component="h1"
            >
              Step {activeStep + 1}/{steps.length} - {steps[activeStep]}&nbsp;
              {isStepOptional(activeStep) && "(Optional)"}
            </Typography>
          )}

          {hasCompletedSteps && (
            <Typography
              variant="h6"
              component="h1"
            >
              Password has been reset.
            </Typography>
          )}

          {/* Step Alerts */}
          { successMessage && (
            <Alert sx={{ mt: 2 }} severity="success">{successMessage}</Alert>
          )}
          { errorMessage && (
            <Alert sx={{ mt: 2 }} severity="error">{errorMessage}</Alert>
          )}

          {/* Step Content */}

          {activeStep === 0 && (
            <Box sx={{ pt: 2 }}>
              <Typography sx={{ mb: 1 }}>Please enter email associated with the account.</Typography>
              <TextField
                sx={{ width: '100%' }}
                type="email"
                name="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter Email"
              />
            </Box>
          )}
          {activeStep === 1 && (
            <Box sx={{ pt: 2 }}>
              <Typography sx={{ mb: 1 }}>Please enter confirmation code sent to your email.</Typography>
              <TextField
                sx={{ width: '100%' }}
                type="text"
                name="confirmCode"
                value={confirmCode}
                onChange={e => setConfirmCode(e.target.value)}
                placeholder="Enter Confirmation Code"
              />
            </Box>
          )}
          {activeStep === 2 && (
            <Box>
              <Typography sx={{ mt: 2, mb: 1 }}>New Password</Typography>
              <TextField
                sx={{ width: '100%' }}
                type="password"
                name="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="my password"
              />
            </Box>
          )}

          {/* Step Navigation */}
          {!hasCompletedSteps && (
            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
              <Button
                color="inherit"
                disabled={activeStep === 0}
                onClick={handleBack}
                sx={{ mr: 1 }}
              >
                Back
              </Button>
              <Box sx={{ flex: '1 1 auto' }} />
              {isStepOptional(activeStep) && (
                <Button color="inherit" onClick={handleSkip} sx={{ mr: 1 }}>
                  Skip
                </Button>
              )}
              {activeStep === 0 && (
                <Button onClick={handleResetPassword}>Send Confirmation Email</Button>
              )}
              {activeStep === 1 && (
                <Button onClick={handleNext}>Submit</Button>
              )}
              {activeStep === 2 && (
                <Button onClick={handleConfirmResetPassword}>Reset Password</Button>
              )}
            </Box>
          )}
          {hasCompletedSteps && ( 
            <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
              <Box sx={{ flex: '1 1 auto' }} />
              <Button onClick={() => navigate('/sign-out')}>Sign In</Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  )
}
