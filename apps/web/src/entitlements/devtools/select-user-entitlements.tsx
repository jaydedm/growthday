'use client';

import { TextField } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import { Theme, useTheme } from '@mui/material/styles';
import MenuItem from '@mui/material/MenuItem';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import FormControlLabel from '@mui/material/FormControlLabel';

const entitlementsList = [
  '01_AUDIO_COURSES',
  '01_VIDEO_COURSES',
  '01_STARTER',
  '01_MASTERY',
  '01_PRO',
  '03_CHPC',
  '06_ULTRA'
];

export function SelectUserEntitlements() {
  const theme = useTheme();
  const devEntitlements = entitlementsStore.useTracked.devEntitlements();
  const devOverride = entitlementsStore.useTracked.devOverride();

  const getStyles = (name: string, personName: string[], theme: Theme) => {
    return {
      fontWeight: personName.includes(name)
        ? theme.typography.fontWeightMedium
        : theme.typography.fontWeightRegular
    };
  };

  return (
    <Stack direction="column">
      <TextField
        select
        label="Set User Entitlements"
        id="select-user-entitlement"
        SelectProps={{ multiple: true }}
        value={entitlementsList}
        onChange={(event) =>
          entitlementsStore.set.devEntitlements(
            event.target.value as unknown as string[]
          )
        }
        fullWidth
        variant="outlined"
      >
        {entitlementsList.map((name) => (
          <MenuItem
            key={name}
            value={name}
            style={getStyles(name, devEntitlements, theme)}
          >
            {name}
          </MenuItem>
        ))}
      </TextField>
      <FormControlLabel
        id="select-user-entitlement-ovveride-label"
        label="Override?"
        control={
          <Checkbox
            id="select-user-entitlement-ovveride"
            checked={devOverride}
            onChange={(_event, checked) =>
              entitlementsStore.set.devOverride(checked)
            }
          />
        }
      />
    </Stack>
  );
}
