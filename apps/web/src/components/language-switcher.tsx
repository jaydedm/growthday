'use client';

import { useChangeLocale, useCurrentLocale } from '@/i18n';
import { i18nConfig, localeNameMap } from '@/i18n/config';
import { FormControlProps, selectClasses, SelectProps } from '@mui/material';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';

export function LanguageSwitcher({
  formControlProps,
  ...props
}: Partial<SelectProps<string>> & {
  formControlProps?: FormControlProps;
}) {
  const currentLocale = useCurrentLocale();
  const changeLocale = useChangeLocale();

  const handleLangChange = (event: SelectChangeEvent) => {
    analytics.track('Click', {
      element_id: 'lang-select',
      type: 'BUTTON',
    });
    changeLocale(event.target.value);
  };

  return (
    <FormControl variant="standard" {...formControlProps}>
      <Select
        disableUnderline
        id="lang-select"
        value={currentLocale}
        onChange={handleLangChange}
        {...props}
        sx={{
          fontSize: '0.7em',
          [`&, .${selectClasses.icon}`]: {
            color: 'inherit',
          },
          ...props.sx,
        }}
      >
        {i18nConfig.locales.map((locale) => (
          <MenuItem dense key={locale} value={locale}>
            {localeNameMap[locale]}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
