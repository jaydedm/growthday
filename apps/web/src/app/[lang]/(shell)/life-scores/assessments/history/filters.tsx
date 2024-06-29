'use client';

import {
  Box,
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
} from '@mui/material';
import { Trans } from '@lingui/macro';
import { LifescoreType, lifescoreTypeLabels } from '../constants/labels';
import React from 'react';
import { lifescoresStore } from '@/stores/lifescore-store';
import { useLifescoreType } from './useLifescoreType';

export default function HistoryFilters() {
  const lifescoreType = useLifescoreType();
  const dayRangeFilter = lifescoresStore.use.dayRangeHistoryFilter();

  const changeTimeRange = (e: SelectChangeEvent<number>) => {
    const timeRange = e.target.value as number;

    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        timeRange,
        element_id: 'time-range-filter',
        type: 'BUTTON',
      });
    }

    lifescoresStore.set.dayRangeHistoryFilter(timeRange);
  };

  const changeLifescoreType = (e: SelectChangeEvent) => {
    if (window.analytics) {
      window.analytics.track('Click', {
        lifescoreType,
        element_id: 'lifescore-type-filter',
        type: 'BUTTON',
      });
    }

    lifescoresStore.set.updateLifescoreTypeHistoryFilter(
      e.target.value as LifescoreType
    );
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <FormControl sx={{ zIndex: 10 }}>
        <Select
          id="lifescore-type-filter"
          value={lifescoreType}
          onChange={changeLifescoreType}
          sx={{
            '& .MuiSelect-select': {
              paddingTop: '6px',
              paddingRight: '30px !important',
              paddingBottom: '6px',
              paddingLeft: '14px',
            },
          }}
        >
          {Object.entries(lifescoreTypeLabels).map(([labelKey, label]) => (
            <MenuItem key={labelKey} value={labelKey}>
              {label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl sx={{ zIndex: 10 }}>
        <Select
          id="time-range-filter"
          value={dayRangeFilter}
          onChange={changeTimeRange}
          sx={{
            '& .MuiSelect-select': {
              paddingTop: '6px',
              paddingRight: '30px !important',
              paddingBottom: '6px',
              paddingLeft: '14px',
            },
          }}
        >
          <MenuItem value={7}>
            <Trans id="life-scores.assessements.time-filters.7days">
              7 Days
            </Trans>
          </MenuItem>
          <MenuItem value={30}>
            <Trans id="life-scores.assessements.time-filters.30days">
              30 Days
            </Trans>
          </MenuItem>
          <MenuItem value={90}>
            <Trans id="life-scores.assessements.time-filters.90days">
              3 Months
            </Trans>
          </MenuItem>
          <MenuItem value={180}>
            <Trans id="life-scores.assessements.time-filters.180days">
              6 Months
            </Trans>
          </MenuItem>
          <MenuItem value={365}>
            <Trans id="life-scores.assessements.time-filters.365days">
              12 Months
            </Trans>
          </MenuItem>
          <MenuItem disabled value={'custom'}>
            <Trans id="life-scores.assessements.time-filters.custom">
              Custom
            </Trans>
          </MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}
