'use client';

import { useChangeLocale, useCurrentLocale } from '@/i18n';
import { i18nConfig, localeNameMap } from '@/i18n/config';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';

type LanguageSwitcherProps = {
  trackParentId: string;
};

export function LanguageSwitcher({ trackParentId }: LanguageSwitcherProps) {
  const currentLocale = useCurrentLocale();
  const changeLocale = useChangeLocale();

  const handleLangChange = (event: SelectChangeEvent) => {
    analytics.track('Click', {
      id: 'lang-select',
      type: 'BUTTON',
      parent_id: trackParentId,
      name: 'Lang Select',
    });
    changeLocale(event.target.value);
  };

  return (
    <FormControl variant="standard">
      <Select
        sx={{
          fontWeight: '300',
          fontSize: '0.7em',
        }}
        disableUnderline
        id="lang-select"
        value={currentLocale}
        label="lang"
        onChange={handleLangChange}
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
