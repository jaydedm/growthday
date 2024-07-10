'use client';

import { ITimezoneOption, useTimezoneSelect } from 'react-timezone-select';
import {
  AutocompleteElement,
  AutocompleteElementProps,
} from 'react-hook-form-mui';
import { useCallback } from 'react';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';

export type TimezoneSelectProps = Omit<
  AutocompleteElementProps,
  'options' | 'transform'
>;

/**
 * Displays a select input for choosing a timezone from the list of options.
 * Should correspond to a string value - name of the timezone
 * @param autocompleteProps - Props passed down to base autocomplete component
 * @param rest - The rest props for the form controlled autocomplete elements component.
 */
export function TimezoneSelect({
  autocompleteProps,
  ...rest
}: TimezoneSelectProps) {
  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });

  const memoizedTimezoneInfo = useCallback(
    (name: string) => getTimezoneInfo(name, timezones),
    [timezones]
  );

  return (
    <AutocompleteElement
      options={timezones}
      transform={{
        input: (name: string | null | undefined) =>
          name ? memoizedTimezoneInfo(name) : '',
        output: (_, timezone: ITimezoneOption | null | undefined) =>
          timezone?.value,
      }}
      autocompleteProps={{
        getOptionLabel: (option) => option.label,
        // MUI typings do not allow the field to be set to true
        // @ts-ignore
        disableClearable: true,
        ...autocompleteProps,
      }}
      {...rest}
    />
  );
}
