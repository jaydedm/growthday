'use client';

import { useEffect, useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import navigate from '../actions/navigate';

export default function TopNav() {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const authSession = await fetchAuthSession();
      if (authSession.tokens) {
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    } catch (e: any) {
      console.log('error: ', e.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    checkAuthStatus();
  }, []);

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar>
        <Typography component="div" sx={{ flexGrow: 1 }}>
          GrowthDay
        </Typography>
        {isLoading && <Typography>Loading...</Typography>}
        {!isLoading && isLoggedIn && (
          <Button color="inherit" onClick={() => navigate('/sign-out')}>Sign Out</Button>
        )}
        {!isLoading && !isLoggedIn && (
          <>
            <Button color="inherit" onClick={() => navigate('/sign-in')}>Sign In</Button>
            <Button color="inherit" onClick={() => navigate('/sign-up')}>Sign Up</Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  )
}