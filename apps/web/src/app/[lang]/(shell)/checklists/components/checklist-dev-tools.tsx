'use client'

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
import {
  useGetChecklist,
  useListAllChecklists,
  useDeleteChecklist,
  getChecklistQueryKey
} from '@/api/checklists/use-checklist';
import {
  useListAllChecklistItems,
  useListAllChecklistItemsForSelectedDate,
  useListAllDailyRecurringChecklistItems,
  useListAllWeeklyRecurringChecklistItems,
  useDeleteChecklistItem
} from '@/api/checklists/use-checklist-item';
import {
  listChecklistItemsByOwnerAndDateQueryKey,
  listDailyRecurringChecklistItemsQueryKey,
  listWeeklyRecurringChecklistItemsQueryKey
} from '@/api/checklists/checklist-item';
import LoadingButton from '@mui/lab/LoadingButton';

enum ChecklistDevToolsView {
  GET_CHECKLIST = "GET_CHECKLIST",
  LIST_CHECKLIST_ITEMS_BY_OWNER_AND_DATE = "LIST_CHECKLIST_ITEMS_BY_OWNER_AND_DATE",
  LIST_DAILY_CHECKLIST_ITEMS = "LIST_DAILY_CHECKLIST_ITEMS",
  LIST_WEEKLY_CHECKLIST_ITEMS = "LIST_WEEKLY_CHECKLIST_ITEMS",
  ACTIONS = "ACTIONS"
}

export function ChecklistDevTools() {
  const [view, setView] = useState<ChecklistDevToolsView>(ChecklistDevToolsView.GET_CHECKLIST);
  const selectedDate = calendarStore.use.selectedDate();

  const {
    data: checklistData,
    isLoading: checklistLoading
  } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));

  const {
    data: allChecklistItemsData,
    isLoading: allChecklistItemsLoading
  } = useListAllChecklistItems();

  const {
    data: checklistItemsData,
    isLoading: checklistItemsLoading
  } = useListAllChecklistItemsForSelectedDate();

  const {
    data: dailyChecklistItemsData,
    isLoading: dailyChecklistItemsLoading
  } = useListAllDailyRecurringChecklistItems();

  const {
    data: weeklyChecklistItemsData,
    isLoading: weeklyChecklistItemsLoading
  } = useListAllWeeklyRecurringChecklistItems();

  const {
    data: allChecklistsData,
    isLoading: allChecklistsLoading
  } = useListAllChecklists();

  const { mutateAsync: deleteChecklist } = useDeleteChecklist();
  const { mutateAsync: deleteChecklistItem } = useDeleteChecklistItem();

  const isLoading = checklistLoading
    || checklistItemsLoading
    || dailyChecklistItemsLoading
    || weeklyChecklistItemsLoading
    || allChecklistsLoading
    || allChecklistItemsLoading;

  const handleDeleteAllChecklists = async () => {
    for (const [index, checklist] of (allChecklistsData || []).entries()) {
      console.log(`deleting checklist ${index + 1}`);
      await deleteChecklist(checklist.date);
    }
  };

  const handleDeleteAllChecklistItems = async () => {
    for (const [index, checklistItem] of (allChecklistItemsData || []).entries()) {
      console.log(`deleting checklist item ${index + 1}`);
      await deleteChecklistItem(checklistItem.id);
    }
  }

  return (
    <Paper sx={{ mt: 3, p: 3, minHeight: '500px', overflowX: 'scroll' }}>

      <Typography variant="h5">
        Checklist Dev Tools
      </Typography>

      <Box sx={{ my: 2 }}>
        <ButtonGroup variant="outlined">
          <LoadingButton
            loading={checklistLoading}
            variant={view === ChecklistDevToolsView.GET_CHECKLIST ? 'contained' : 'outlined'}
            onClick={() => setView(ChecklistDevToolsView.GET_CHECKLIST)}
          >
            GetChecklist
          </LoadingButton>
          <LoadingButton
            loading={checklistItemsLoading}
            variant={view === ChecklistDevToolsView.LIST_CHECKLIST_ITEMS_BY_OWNER_AND_DATE ? 'contained' : 'outlined'}
            onClick={() => setView(ChecklistDevToolsView.LIST_CHECKLIST_ITEMS_BY_OWNER_AND_DATE)}
          >
            ListChecklistItemsByOwnerAndDate
          </LoadingButton>
          <LoadingButton
            loading={dailyChecklistItemsLoading}
            variant={view === ChecklistDevToolsView.LIST_DAILY_CHECKLIST_ITEMS ? 'contained' : 'outlined'}
            onClick={() => setView(ChecklistDevToolsView.LIST_DAILY_CHECKLIST_ITEMS)}
          >
            ListDailyChecklistItems
          </LoadingButton>
          <LoadingButton
            loading={weeklyChecklistItemsLoading}
            variant={view === ChecklistDevToolsView.LIST_WEEKLY_CHECKLIST_ITEMS ? 'contained' : 'outlined'}
            onClick={() => setView(ChecklistDevToolsView.LIST_WEEKLY_CHECKLIST_ITEMS)}
          >
            ListWeeklyChecklistItems
          </LoadingButton>
          <Button
            variant={view === ChecklistDevToolsView.ACTIONS ? 'contained' : 'outlined'}
            onClick={() => setView(ChecklistDevToolsView.ACTIONS)}
          >
            Actions
          </Button>
        </ButtonGroup>
      </Box>

      {/* <Divider sx={{ my: 2 }} /> */}

      {view === ChecklistDevToolsView.GET_CHECKLIST && (
        <Box>

          <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="space-between">
            <Typography variant="h6">
              Checklist For Selected Date: {selectedDate.format('YYYY-MM-DD')}
            </Typography>
          </Box>

          <Grid container sx={{ mt: 2 }}>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Query Key</Typography>
              <pre>{JSON.stringify(getChecklistQueryKey() || {}, null, 2)}</pre>
            </Grid>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Data</Typography>
              <pre>{JSON.stringify(checklistData || {}, null, 2)}</pre>
            </Grid>
          </Grid>
        </Box>
      )}

      {view === ChecklistDevToolsView.LIST_CHECKLIST_ITEMS_BY_OWNER_AND_DATE && (
        <Box>

          <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="space-between">
            <Typography variant="h6">
              Checklist Items For Selected Date: {selectedDate.format('YYYY-MM-DD')}
            </Typography>
          </Box>

          <Grid container sx={{ mt: 2 }}>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Query Key</Typography>
              <pre>{JSON.stringify(listChecklistItemsByOwnerAndDateQueryKey() || {}, null, 2)}</pre>
            </Grid>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Data</Typography>
              <pre>{JSON.stringify(checklistItemsData || [], null, 2)}</pre>
            </Grid>
          </Grid>
        </Box>
      )}

      {view === ChecklistDevToolsView.LIST_DAILY_CHECKLIST_ITEMS && (
        <Box>

          <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="space-between">
            <Typography variant="h6">
              Daily Recurring Checklist Items
            </Typography>
          </Box>

          <Grid container sx={{ mt: 2 }}>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Query Key</Typography>
              <pre>{JSON.stringify(listDailyRecurringChecklistItemsQueryKey() || {}, null, 2)}</pre>
            </Grid>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Data</Typography>
              <pre>{JSON.stringify(dailyChecklistItemsData || [], null, 2)}</pre>
            </Grid>
          </Grid>
        </Box>
      )}

      {view === ChecklistDevToolsView.LIST_WEEKLY_CHECKLIST_ITEMS && (
        <Box>

          <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="space-between">
            <Typography variant="h6">
              Weekly Recurring Checklist Items
            </Typography>
            { }
          </Box>

          <Grid container sx={{ mt: 2 }}>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Query Key</Typography>
              <pre>{JSON.stringify(listWeeklyRecurringChecklistItemsQueryKey() || {}, null, 2)}</pre>
            </Grid>
            <Grid item xs={12} md={6} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Data</Typography>
              <pre>{JSON.stringify(weeklyChecklistItemsData || [], null, 2)}</pre>
            </Grid>
          </Grid>
        </Box>
      )}

      {view === ChecklistDevToolsView.ACTIONS && (
        <Box>

          <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="space-between">
            <Typography variant="h6">
              Actions
            </Typography>
            { }
          </Box>

          <Grid container sx={{ mt: 2 }}>
            <Grid item xs={12} sx={{ p: 2, overflowX: 'scroll' }}>
              <Typography fontWeight="bold">Checklists ({allChecklistsData?.length})</Typography>
              <Button
                variant="contained"
                color="error"
                disabled={allChecklistsLoading}
                onClick={handleDeleteAllChecklists}
              >
                Delete All Checklists
              </Button>
              <Typography fontWeight="bold" sx={{ mt: 2 }}>
                Checklist Items {allChecklistItemsLoading ? 'Loading' : `(${allChecklistItemsData?.length})`}
              </Typography>
              <Button
                variant="contained"
                color="error"
                onClick={handleDeleteAllChecklistItems}
                disabled={allChecklistItemsLoading}
              >
                Delete All Checklist Items
              </Button>
            </Grid>
          </Grid>
        </Box>
      )}
    </Paper>
  );
}
