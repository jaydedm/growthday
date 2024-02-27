'use client';

import { useState } from 'react';
import Link from 'next/link'
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import InputAdornment from '@mui/material/InputAdornment';
import { signIn } from 'aws-amplify/auth';
import navigate from '../actions/navigate';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  
  const handleMouseDownPassword = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
  };

  async function handleSignIn() {
    try {
      setError(null);
      const { isSignedIn } = await signIn({ username: email, password });
      if (isSignedIn) {
        navigate('/');
      }
    } catch (e: any) {
      console.log('error:', e.message);
      setError(e.message);
    }
  }

  return (
    <Grid container spacing={0}>
      <Grid
        item
        xs={12}
        md={4}
        sx={{
          order: { xs: 2, md: 1 }
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            height: { xs: 'auto', sm: 'calc(100vh - 64px)' },
            mt: { xs: 3, sm: 0 },
            alignItems: "center",
            flexGrow: 1
          }}
        >
          <Paper sx={{ p: 3 }}>
            <Stack direction="column" spacing={2}>
              <Typography variant="h5" component="h1">
                Log into your account
              </Typography>
              { error && (
                <Alert sx={{ mt: 2 }} severity="error">{error}.</Alert>
              )}
              <TextField
                placeholder="Email Address"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
              />
              <TextField
                type={passwordVisible ? "text" : "password"}
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setPasswordVisible(!passwordVisible)}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                      >
                        {passwordVisible ? (
                          <VisibilityOffIcon />
                        ) : (
                          <VisibilityIcon />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button variant="contained" onClick={handleSignIn}>
                Log in
              </Button>
              <Link href="/password-reset" passHref>
                <Typography variant="body1">I Forgot My Password</Typography>
              </Link>
            </Stack>
          </Paper>
        </Box>
      </Grid>
      <Grid item xs={12} md={8} sx={{ order: { xs: 1, md: 2 } }}>
        {/* Image */}
      </Grid>
    </Grid>
  );
}
