import { customerCategoryList } from '../constants/customer-category';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { Button } from '@mui/material';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { RadioButtonGroup, useWatch } from 'react-hook-form-mui';
import { useSwiper } from 'swiper/react';

export function OnboardingCustomerCategory() {
  const swiper = useSwiper();
  const value = useWatch({ name: 'surveyCustCategory' });
  const { i18n } = useLingui();

  const options = customerCategoryList.map((category) => ({
    id: category.id,
    label: i18n.t(category.title)
  }));

  return (
    <Stack direction="column" spacing={3}>
      <Typography textAlign="center" variant="h6">
        <Trans id="onboarding.customer-category.title">Are you:</Trans>
      </Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        <RadioButtonGroup options={options} name="surveyCustCategory" />
      </Box>
      <Button onClick={() => swiper.slideNext()} disabled={!value}>
        <Trans id="onboarding.customer-category.next">NEXT</Trans>
      </Button>
    </Stack>
  );
}
