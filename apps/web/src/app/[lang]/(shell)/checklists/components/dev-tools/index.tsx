'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Fab from '@mui/material/Fab';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import { useAuthStore } from '@/stores/auth-store-provider';
import { checklistStore } from '@/stores/checklist-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useDeleteChecklist } from '@/api/checklists/use-delete-checklist';
import {
  getChecklistQuery,
  listDailyRecurringChecklistItemsQuery
} from '@/api/checklists/queries';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

export function ChecklistDevTools() {
  const authStore = useAuthStore();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const selectedDate = checklistStore.use.selectedDate();
  const startDate = checklistStore.use.startDate();
  const taskTitles = checklistStore.use.taskTitles();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  const { data: checklist } = useSuspenseQuery(
    getChecklistQuery(graphqlClient, userId || '', selectedDate)
  );

  const { data: dailyRecurringChecklistItems } = useSuspenseQuery(
    listDailyRecurringChecklistItemsQuery(graphqlClient, userId || '')
  );

  const { mutateAsync: deleteChecklist } = useDeleteChecklist();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  const handleDeleteChecklist = async () => {
    if (checklist) {
      await deleteChecklist({
        input: checklist,
        checklistItems: dailyRecurringChecklistItems
      });
    }
  };

  return (
    <div>
      <Fab
        color="primary"
        aria-label="open checklist dev tool drawer"
        onClick={toggleDrawer}
        style={{
          height: '48px',
          width: '48px',
          position: 'fixed',
          bottom: '12px',
          right: '75px',
          zIndex: 1000
        }}
      >
        <MenuIcon />
      </Fab>

      <Drawer
        anchor="bottom"
        open={isDrawerOpen}
        onClose={toggleDrawer}
        PaperProps={{ style: { height: '60%' } }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{ overflowX: 'scroll' }}
          >
            <Tab label="State Store" />
            <Tab label="Checklist" />
            <Tab label="Daily Recurring Checklist Items" />
            <Tab label="Checks" />
            <Tab label="Actions" />
          </Tabs>

          <IconButton onClick={toggleDrawer} aria-label="close" sx={{ mr: 1 }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ overflowY: 'scroll' }}>
          {activeTab === 0 && (
            <>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Property</TableCell>
                      <TableCell>Value</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>selectedDate</TableCell>
                      <TableCell>
                        {dayjs.tz(selectedDate).format('YYYY-MM-DD ')}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>startDate</TableCell>
                      <TableCell>
                        {dayjs.tz(startDate).format('YYYY-MM-DD ')}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>taskTitles</TableCell>
                      <TableCell>
                        {JSON.stringify(taskTitles, null, 2)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
          {activeTab === 1 && (
            <Box sx={{ p: 2 }}>
              <pre>{JSON.stringify(checklist, null, 2)}</pre>
            </Box>
          )}
          {activeTab === 2 && (
            <Box sx={{ p: 2 }}>
              <pre>{JSON.stringify(dailyRecurringChecklistItems, null, 2)}</pre>
            </Box>
          )}
          {activeTab === 3 && (
            <Box sx={{ p: 2 }}>
              <Stack direction="column" spacing={3}></Stack>
            </Box>
          )}
          {activeTab === 4 && (
            <Box sx={{ p: 2 }}>
              <Stack direction="column" spacing={2}>
                <Typography>Delete Currently Selected Checklist</Typography>
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    color="error"
                    onClick={handleDeleteChecklist}
                  >
                    Delete Checklist
                  </Button>
                </Stack>
              </Stack>
            </Box>
          )}
        </Box>
      </Drawer>
    </div>
  );
}
