import { xor } from 'lodash-es';
import { useSwiper } from 'swiper/react';
import { intentList } from '../constants/intent-list';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { Button, Chip, Collapse } from '@mui/material';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useController } from 'react-hook-form-mui';
import CheckIcon from '@mui/icons-material/Check';

export function OnboardingIntent() {
  const swiper = useSwiper();
  const {
    field: { value, onChange }
  } = useController({ name: 'intents' });
  const { i18n } = useLingui();

  const handleClick = (intentId: string) => {
    analytics.track('Click', {
      element_id: `intent-chip-${intentId}`,
      type: 'CHIPS',
      parent_id: 'Onboarding Modal',
      context: {
        intent_id: intentId,
        selected: !value?.includes(intentId),
        current_selections: value
      }
    });
    onChange(xor(value, [intentId]));
    setTimeout(() => swiper.updateAutoHeight(), 200);
  };

  return (
    <Stack direction="column" spacing={3}>
      <Typography textAlign="center" variant="h6">
        <Trans id="onboarding.intent.title">
          Let us build your personal growth plan now - it&apos;s fast! Select
          the areas you want to work on the MOST!
        </Trans>
      </Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        {intentList.map((intent) => {
          const selected = value?.includes(intent.id);
          return (
            <Chip
              onClick={() => handleClick(intent.id)}
              clickable
              key={intent.id}
              label={i18n.t(intent.title)}
              icon={
                <Collapse orientation="horizontal" in={!!selected}>
                  <CheckIcon fontSize="small" />
                </Collapse>
              }
              sx={{
                color: 'text.primary',
                '&.MuiChip-colorSecondary': {
                  color: 'secondary.main',
                  backgroundColor:
                    'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-selectedOpacity))'
                }
              }}
              color={selected ? 'secondary' : 'default'}
            />
          );
        })}
      </Box>
      <Button
        size="large"
        id="intent-next-button"
        onClick={() => swiper.slideNext()}
        disabled={!value?.length}
      >
        <Trans id="onboarding.intent.next">NEXT</Trans>
      </Button>
    </Stack>
  );
}
