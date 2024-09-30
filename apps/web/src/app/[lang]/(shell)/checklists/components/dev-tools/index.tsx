'use client';

import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Divider from '@mui/material/Divider';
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
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import { checklistStore } from '@/stores/checklist-store';
import {
  ChecklistItem,
  ChecklistChildItem,
  CombinedChecklistItem
} from '@/api/checklists/types';
import {
  useListAllChecklistItems,
  useListAllChecklistItemsForSelectedDate,
  useListAllDailyRecurringChecklistItems,
  useListAllWeeklyRecurringChecklistItems,
  useDeleteChecklistItem
} from '@/api/checklists/use-checklist-item';
import {
  useGetChecklist,
  useListAllChecklists,
  useDeleteChecklist,
  getChecklistQueryKey
} from '@/api/checklists/use-checklist';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

type ChecklistItemArrayReferenceResult = {
  checklistItem: ChecklistItem;
  referenceCount: number
}

type DeletedItemResult = {
  childItem: ChecklistChildItem;
  references: CombinedChecklistItem[];
  referenceCount: number;
}

export function ChecklistDevTools() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [deleteMessage, setDeleteMessage] = useState<string | undefined>();
  const selectedDate = checklistStore.use.selectedDate();
  const startDate = checklistStore.use.startDate();
  const taskTitles = checklistStore.use.taskTitles();
  const checklist = checklistStore.use.checklist();
  const checklistItems = checklistStore.use.selectedDateChecklistItems();
  const dailyChecklistItems = checklistStore.use.dailyRecurringChecklistItems();
  const combinedChecklistItems = checklistStore.use.combinedChecklistItems();
  const isLoading = !checklist || !checklistItems || !dailyChecklistItems || !combinedChecklistItems;

  const {
    data: allChecklists,
    isLoading: allChecklistsLoading
  } = useListAllChecklists();

  const {
    data: allChecklistItems,
    isLoading: allChecklistItemsLoading
  } = useListAllChecklistItems();

  const { mutateAsync: deleteChecklist } = useDeleteChecklist();
  const { mutateAsync: deleteChecklistItem } = useDeleteChecklistItem();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  const checklistItemArrayReferences = useMemo(() => {
    let results: ChecklistItemArrayReferenceResult[] = [];
    for (const checklistItem of (combinedChecklistItems || [])) {
      const checklistReferences = (checklist?.items || []).filter(childItem => childItem.itemId === checklistItem.id);
      results.push({ checklistItem, referenceCount: checklistReferences.length });
    }
    return results;
  }, [
    checklist,
    checklistItems,
    dailyChecklistItems,
    combinedChecklistItems
  ]);

  const deletedChecklistItemReferences = useMemo(() => {
    const deletedChecklistItems: DeletedItemResult[] = (checklist?.items || [])
      .filter(childItem => childItem.deleted)
      .map(childItem => {
        const combinedChecklistReferences = (combinedChecklistItems || [])
          .filter(checklistItem => {
            return checklistItem.id === childItem.itemId;
          });
        return {
          references: combinedChecklistReferences,
          childItem,
          referenceCount: combinedChecklistReferences.length
        };
      });
    return deletedChecklistItems;
  }, [
    checklist,
    checklistItems,
    dailyChecklistItems,
    combinedChecklistItems
  ]);

  const handleDeleteAllChecklists = async () => {
    for (const [index, checklist] of (allChecklists || []).entries()) {
      setDeleteMessage(`deleting checklist ${index + 1}/${allChecklists?.length}`);
      await deleteChecklist(checklist.date);
    }
    setDeleteMessage(`${allChecklists?.length} checklists deleted.`);
    setTimeout(() => {
      setDeleteMessage(undefined);
    }, 3000);
  };

  const handleDeleteAllChecklistItems = async () => {
    for (const [index, checklistItem] of (allChecklistItems || []).entries()) {
      setDeleteMessage(`deleting checklist item ${index + 1}/${allChecklistItems?.length}`);
      await deleteChecklistItem(checklistItem.id);
    }
    setDeleteMessage(`${allChecklistItems?.length} checklist items deleted.`);
    setTimeout(() => {
      setDeleteMessage(undefined);
    }, 3000);
  };

  const checklistItemArrayReferenceElements = checklistItemArrayReferences.map(result => (
    <TableRow key={`checklist-item-ref-check-${result.checklistItem.id}`}>
      <TableCell>{result.checklistItem.id}</TableCell>
      <TableCell>
        {result.referenceCount}
        {result.referenceCount === 1 ? (
          <CheckCircleIcon style={{ color: 'green', marginLeft: '8px' }} />
        ) : (
          <CancelIcon style={{ color: 'red', marginLeft: '8px' }} />
        )}
      </TableCell>
    </TableRow>
  ));

  const deletedChecklistItemReferencesElements = deletedChecklistItemReferences.map(result => (
    <TableRow key={`deleted-checklist-item-ref-check-${result.childItem.itemId}`}>
      <TableCell>{result.childItem.itemId}</TableCell>
      <TableCell>
        {result.referenceCount}
        {result.referenceCount === 0 ? (
          <CheckCircleIcon style={{ color: 'green', marginLeft: '8px' }} />
        ) : (
          <CancelIcon style={{ color: 'red', marginLeft: '8px' }} />
        )}
      </TableCell>
      <TableCell>
        {result.references.length > 0 ? (
          <pre>{JSON.stringify(result.references, null, 2)}</pre>
        ) : (
          'N/A'
        )}
      </TableCell>
    </TableRow>
  ));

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
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ borderBottom: 1, borderColor: 'divider' }}>

          <Tabs value={activeTab} onChange={handleTabChange} sx={{ overflowX: 'scroll' }}>
            <Tab label="State Store" />
            <Tab label="Checklist" />
            <Tab label="Checklist Items" />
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
                      <TableCell>{selectedDate.format('YYYY-MM-DD ')}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>startDate</TableCell>
                      <TableCell>{startDate.format('YYYY-MM-DD ')}</TableCell>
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
              <Box>
                <Typography component="h5">Checklist Items</Typography>
                <pre>{JSON.stringify(checklistItems, null, 2)}</pre>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box>
                <Typography component="h5">Daily Checklist Items</Typography>
                <pre>{JSON.stringify(dailyChecklistItems, null, 2)}</pre>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box>
                <Typography component="h5">Combined Checklist Items</Typography>
                <pre>{JSON.stringify(combinedChecklistItems, null, 2)}</pre>
              </Box>
            </Box>
          )}
          {activeTab === 3 && (
            <Box sx={{ p: 2 }}>
              <Stack direction="column" spacing={3}>

                <Box>
                  <Typography component="h5">Check: Each checklist item, in the combined checklist items array, has a matching reference in the checklist items array.</Typography>
                  {!checklistItemArrayReferenceElements.length ? (
                    <>
                      <Divider sx={{ my: 1 }} />
                      <Typography>No combined checklist items exist to be shown for the selected date.</Typography>
                    </>
                  ) : (
                    <TableContainer component={Paper} sx={{ mt: 2 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Checklist Item ID</TableCell>
                            <TableCell>Count</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {checklistItemArrayReferenceElements}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>

                <Box>
                  <Typography component="h5">Check: Each soft deleted checklist item, does not appear in the combined checklist item array.</Typography>
                  {!deletedChecklistItemReferencesElements.length ? (
                    <>
                      <Divider sx={{ my: 1 }} />
                      <Typography>No deleted checklist items exist for the selected date.</Typography>
                    </>
                  ) : (
                    <TableContainer component={Paper} sx={{ mt: 2 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Checklist Item ID</TableCell>
                            <TableCell>Count</TableCell>
                            <TableCell>References</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {deletedChecklistItemReferencesElements}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>

              </Stack>
            </Box>
          )}
          {activeTab === 4 && (
            <Box sx={{ p: 2 }}>
              {allChecklistsLoading || allChecklistItemsLoading ? (
                <Typography>Loading All Checklists and Checklist Items...</Typography>
              ) : (
                <Stack direction="column" spacing={3}>
                  {!deleteMessage ? (
                    <Typography>Delete All Checklist Related Records From Database</Typography>
                  ) : (
                    <Typography>{deleteMessage}</Typography>
                  )}
                  <Stack direction="row" spacing={2}>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={handleDeleteAllChecklists}
                    >
                      Delete {(allChecklists || []).length} Checklists
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={handleDeleteAllChecklistItems}
                    >
                      Delete {(allChecklistItems || []).length} Checklist Items
                    </Button>
                  </Stack>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Set New Today"
                      onChange={(date) => {
                        if (date) {
                          checklistStore.set.newToday(date);
                        }
                      }}
                    />
                  </LocalizationProvider>
                </Stack>
              )}
            </Box>
          )}
        </Box>
      </Drawer >
    </div >
  );
};
