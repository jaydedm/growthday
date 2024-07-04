'use client';

import { State } from 'country-state-city';
import {
  AutocompleteElement,
  AutocompleteElementProps,
} from 'react-hook-form-mui';
import { getCountryInfo } from '@/utils/countries';
import { useMemo } from 'react';

export type StateSelectElementProps = Omit<
  AutocompleteElementProps,
  'options'
> & { country: string };

/**
 * Displays a select input for choosing a state from the list of states of given country.
 * @param country - Selected country
 * @param rest - The rest props for the form controlled autocomplete elements component.
 */
export function StateSelectElement({
  country,
  ...rest
}: StateSelectElementProps) {
  const countryInfo = getCountryInfo(country);
  const states = useMemo(
    () =>
      State.getStatesOfCountry(countryInfo?.isoCode).map((state) => state.name),
    [countryInfo?.isoCode]
  );

  return <AutocompleteElement options={states} {...rest} />;
}
