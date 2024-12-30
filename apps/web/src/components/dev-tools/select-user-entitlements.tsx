'use client';

import { TextField } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Theme, useTheme } from '@mui/material/styles';
import MenuItem from '@mui/material/MenuItem';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import FormControlLabel from '@mui/material/FormControlLabel';
import { isUserDev } from '@/utils/acl';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';

const entitlementsList = [
  '01_MASTERY',
  '01_PRO',
  '01_STARTER',
  '02_ADVANCED_HUMAN_BEHAVIOR_CHANGE_MASTERCLASS',
  '02_CONFIDENCE_MASTERCLASS',
  '02_FOCUS_DISCIPLINE_MASTERCLASS',
  '02_HIGH_PERFORMANCE_GPS',
  '02_HIGH_PERFORMANCE_SYSTEM',
  '02_MINDSET_RESILIENCE_MASTERCLASS',
  '02_OVERCOME_STRESS_MASTERCLASS',
  '02_PERSUASION_MASTERCLASS',
  '02_PRODUCTIVITY_MASTERCLASS',
  '02_RELATIONSHIP_EVENT',
  '02_SECRETS_OF_THE_TOP_TWO',
  '02_SELF_DISCIPLINE_MASTERY_COLLECTION',
  '02_SUCCESS_ACCELERATOR',
  '02_WEALTH_HABIT_MASTERCLASS',
  '03_CHPC_ACTIVE',
  '03_CHPC_CHARGE',
  '03_CHPC_DECLARATION',
  '03_CHPC_LEADERSHIP',
  '03_CHPC_NEW',
  '05_TEAMS',
  '06_ULTRA',
  '11_AUDIOBOOKS',
  '11_VIDEO_COURSES'
];

export function SelectUserEntitlements() {
  const authStore = useAuthStore();
  const theme = useTheme();
  const devEntitlements = entitlementsStore.useTracked.devEntitlements();
  const devOverride = entitlementsStore.useTracked.devOverride();
  const entity = entitlementsStore.useTracked.entity();
  const user = authStore.useTracked.user();
  const isDev = isUserDev(user);

  const { isEntitled, missingEntitlements, existingEntitlements } =
    useUpsellOffering({
      requiredEntitlements: (entity?.requiredEntitlements as string[]) || []
    });

  const getStyles = (name: string, personName: string[], theme: Theme) => {
    return {
      fontWeight: personName.includes(name)
        ? theme.typography.fontWeightMedium
        : theme.typography.fontWeightRegular
    };
  };

  if (!isDev) return null;

  return (
    <Stack direction="column">
      <Box>
        <TextField
          select
          label="Set User Entitlements"
          id="select-user-entitlement"
          SelectProps={{ multiple: true }}
          value={devEntitlements}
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
      </Box>
      <Box>
        <Typography>Last Entitlement Check</Typography>
        <Typography>entity.id: {entity?.id}</Typography>
        <Typography>
          entity.requiredEntitlements:{' '}
          {(entity?.requiredEntitlements || []).join(', ')}
        </Typography>
        <Typography>
          user.isEntitled: {isEntitled ? 'true' : 'false'}
        </Typography>
        <Typography>
          user.existingEntitlements: {(existingEntitlements || []).join(', ')}
        </Typography>
        <Typography>
          user.missingEntitlements: {(missingEntitlements || []).join(', ')}
        </Typography>
      </Box>
    </Stack>
  );
}
