'use client';

import { Entitlement } from '@/entitlements/enums';
import { TextField } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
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

const entitlementsList = Object.values(Entitlement);

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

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
        <Autocomplete
          multiple
          id="select-user-entitlement"
          options={entitlementsList}
          onChange={(_event, newValue) =>
            entitlementsStore.set.devEntitlements(newValue)
          }
          disableCloseOnSelect
          renderOption={(props, option, { selected }) => {
            const { key, ...optionProps } = props;
            return (
              <li key={key} {...optionProps}>
                <Checkbox
                  size="small"
                  icon={icon}
                  checkedIcon={checkedIcon}
                  style={{ marginRight: 8 }}
                  checked={selected}
                />
                {option}
              </li>
            );
          }}
          renderInput={(params) => (
            <TextField {...params} label="Set User Entitlements" />
          )}
        />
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
