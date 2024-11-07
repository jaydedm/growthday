'use client'

import { useState } from 'react';
import { Theme, useTheme } from '@mui/material/styles';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { UserEntitlement } from '@/types';
import { userEntitlementsStore } from '@/stores/user-entitlements-store';

export function SelectUserEntitlements() {
  const theme = useTheme();
  const [entitlementNames, setEntitlementNames] = useState<string[]>([]);
  const entitlementKeyNames = Object.keys(UserEntitlement).filter(key => isNaN(Number(key)));

  const handleChange = (event: SelectChangeEvent<typeof entitlementNames>) => {
    const { target: { value } } = event;
    const updatedEntitlementKeyNames = typeof value === 'string' ? value.split(',') : value;
    setEntitlementNames(updatedEntitlementKeyNames);
    let updatedEntitlements: Record<string, any> = {};
    for (const key of updatedEntitlementKeyNames) {
      const enumKey = UserEntitlement[key as keyof typeof UserEntitlement];
      updatedEntitlements[enumKey] = {
        expires_date: '',
        grace_period_expires_date: '',
        product_identifier: '',
        purchase_date: ''
      };
    };
    userEntitlementsStore.set.entitlements(updatedEntitlements);
  };

  const getStyles = (name: string, personName: string[], theme: Theme) => {
    return {
      fontWeight: personName.includes(name)
        ? theme.typography.fontWeightMedium
        : theme.typography.fontWeightRegular,
    };
  };

  return (
    <FormControl sx={{ width: '100%' }}>
      <InputLabel id="select-user-entitlement-label">Set User Entitlements</InputLabel>
      <Select
        labelId="select-user-entitlement-label"
        id="select-user-entitlement"
        multiple
        value={entitlementNames}
        onChange={handleChange}
        fullWidth
      >
        {entitlementKeyNames.map((name) => (
          <MenuItem
            key={name}
            value={name}
            style={getStyles(name, entitlementNames, theme)}
          >
            {name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}