'use client';

import { State } from 'country-state-city';
import {
  AutocompleteElement,
  AutocompleteElementProps,
} from 'react-hook-form-mui';
import { getCountryInfo } from '@/utils/countries';
import { useMemo } from 'react';
import { useLingui } from '@lingui/react';

export type StateSelectElementProps = Omit<
  AutocompleteElementProps,
  'options'
> & { country: string };

/**
 * Displays a select input for choosing a state from the list of states of given country.
 * Linked value should be a string - state name or null
 * @param country - Selected country
 * @param autocompleteProps - Props passed down to base autocomplete component
 * @param rest - The rest props for the form controlled autocomplete elements component.
 */
export function StateSelectElement({
  country,
  autocompleteProps,
  ...rest
}: StateSelectElementProps) {
  const { i18n } = useLingui();

  const countryInfo = country ? getCountryInfo(country) : null;
  const states = useMemo(
    () => [
      null,
      ...State.getStatesOfCountry(countryInfo?.isoCode).map(
        (state) => state.name
      ),
    ],
    [countryInfo?.isoCode]
  );

  return (
    <AutocompleteElement
      options={states}
      autocompleteProps={{
        getOptionLabel: (option: string | null) =>
          option ||
          i18n.t({
            id: `state-select-element.no-selection`,
            message: 'Select a state',
          }),
        ...autocompleteProps,
      }}
      {...rest}
    />
  );
}
