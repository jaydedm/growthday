'use client';

import { usePathname } from 'next/navigation';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import HomeIcon from '@mui/icons-material/Home';
import navigate from '../actions/navigate';

export default function LeftNav() {
  const pathname = usePathname();

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'fixed',
        top: '0px',
        left: '0px',
        height: '100vh',
        width: {
          xs: '60px',
          md: '150px',
          lg: '240px'
        }
      }}
    >
      <Toolbar />
      <ButtonGroup
        orientation="vertical"
        sx={{
          width: '100%',
          borderRadius: '0px',
          '& > *': {
            justifyContent: 'flex-start !important',
            borderRadius: '0px !important'
          },
        }}
      >
        <Button
          onClick={() => navigate('/')}
          variant={pathname === '/' ? 'contained' : 'outlined'}
          sx={{
            '& > *:nth-child(even)': {
              display: {
                xs: 'none',
                md: 'block'
              }
            },
          }}
        >
          <HomeIcon sx={{ height: '.8em' }} />&nbsp;
          <Typography>Home</Typography>
        </Button>
      </ButtonGroup>
    </Paper>
  )
}
