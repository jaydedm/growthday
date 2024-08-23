'use client';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Typography,
  IconButton
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CreateIcon from '@mui/icons-material/Create';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Lifescore, lifescoreTypeLabels } from '../constants/labels';
import { Trans } from '@lingui/macro';
import { useLifescoreType } from './useLifescoreType';
import { CircularProgressWithLabel } from '../../components/lifescore-card';
import dayjs from 'dayjs';
import { MouseEvent, useCallback, useRef, useState } from 'react';
import { CreateJournal } from '../../../journal/components/create-journal';
import { useDeleteLifescore } from '../../api/delete';
import { useLingui } from '@lingui/react';
import { Loading } from '@/components/loading';
import {
  LifescoreMetricBarChart,
  LifescoreMetricBarChartLegend
} from './ScoreMetricBarChart';
import { useResizeObserver } from 'usehooks-ts';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import { DeleteLifescoreDialog } from '../components/delete-lifescore-dialog';

type ScoreActivityCardProps = {
  lifescore: Lifescore;
  lifescoreMetrics: Array<[string, React.ReactNode]>;
  isFirstCard: boolean;
};

export function ScoreActivityCard({
  lifescore,
  lifescoreMetrics,
  isFirstCard
}: ScoreActivityCardProps) {
  const [expanded, setExpanded] = useState(isFirstCard);
  const [showJournalEditor, setShowJournalEditor] = useState(false);
  const [deletingLifescore, setDeletingLifescore] = useState(false);

  const deleteLifescoreDialogState = usePopupState({
    variant: 'dialog'
  });

  const barChartParentRef = useRef(null);
  const { width: barChartWidth, height: barChartHeight } = useResizeObserver({
    ref: barChartParentRef
  });

  const lifescoreType = useLifescoreType();
  const { mutateAsync: deleteLifescore } = useDeleteLifescore(lifescoreType);

  const formatDate = (dateString: string) =>
    dayjs(dateString).format('MMM D, YYYY [at] h:mm A');

  const handleLifescoreDeleteClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (window.analytics) {
      window.analytics.track('Click', {
        element_id: 'lifescore-delete-button',
        type: 'BUTTON',
        description: 'Delete button clicked (pre-confirmation)'
      });
    }

    deleteLifescoreDialogState.open(event);
  };

  const handleDeleteLifescore = useCallback(() => {
    if (window.analytics) {
      window.analytics.track('Click', {
        element_id: 'lifescore-delete-button',
        type: 'BUTTON',
        description: 'Delete button clicked (post-confirmation)'
      });
    }

    setDeletingLifescore(true);
    deleteLifescore({ id: lifescore.id });
  }, [deleteLifescore, lifescore.id]);

  const toggleAccordion = (_: any, expanded: boolean) => {
    if (window.analytics) {
      window.analytics.track('Click', {
        expanded,
        element_id: 'lifescore-activity-card',
        type: 'BUTTON'
      });
    }
    setExpanded(expanded);
  };

  const toggleJournalEditor = () =>
    setShowJournalEditor((prev) => {
      if (window.analytics) {
        window.analytics.track('Click', {
          element_id: 'lifescore-activity-journal-button',
          type: 'BUTTON',
          expanded: !prev
        });
      }

      return !prev;
    });

  return (
    <>
      <DeleteLifescoreDialog
        onDelete={handleDeleteLifescore}
        {...bindDialog(deleteLifescoreDialogState)}
      />

      <Accordion
        id="lifescore-activity-card"
        expanded={expanded}
        onChange={toggleAccordion}
        sx={{
          borderRadius: '10px',
          marginTop: '1rem',
          '&::before': {
            backgroundColor: 'none !important',
            opacity: '0 !important'
          }
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <CircularProgressWithLabel
              value={lifescore.averageScorePercentage}
            />
            <Box>
              <Typography variant="body1" sx={{ color: 'text.disabled' }}>
                {formatDate(lifescore.createdAt)}
              </Typography>
              <Typography
                variant="h4"
                sx={{ fontSize: '1rem', fontWeight: 600 }}
              >
                {lifescoreTypeLabels[lifescoreType]}
              </Typography>
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Box
            ref={barChartParentRef}
            sx={{
              width: '100%',
              minHeight: '300px'
            }}
          >
            <LifescoreMetricBarChart
              lifescore={lifescore}
              lifescoreMetrics={lifescoreMetrics}
              width={barChartWidth ?? 0}
              height={barChartHeight ?? 0}
            />
          </Box>

          <LifescoreMetricBarChartLegend lifescore={lifescore} />

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              margin: '1rem 0'
            }}
          >
            <Button
              id="lifescore-activity-journal-button"
              variant="outlined"
              onClick={toggleJournalEditor}
            >
              <CreateIcon sx={{ marginRight: '0.5rem' }} />
              <Typography variant="body1" sx={{ fontSize: '0.9rem' }}>
                <Trans id="life-scores.write-journal">
                  Write Journal Entry
                </Trans>
              </Typography>
            </Button>

            {deletingLifescore && <Loading />}
            {!deletingLifescore && (
              <IconButton
                id="lifescore-delete-button"
                onClick={handleLifescoreDeleteClick}
              >
                <DeleteOutlineIcon />
              </IconButton>
            )}
          </Box>

          {showJournalEditor && (
            <CreateJournal
              hideJournalPrompts={true}
              paperContainerStyles={{ p: 0 }}
            />
          )}
        </AccordionDetails>
      </Accordion>
    </>
  );
}
