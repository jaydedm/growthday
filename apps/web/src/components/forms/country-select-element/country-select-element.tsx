'use client';

import { ICountry } from 'country-state-city';
import {
  AutocompleteElement,
  AutocompleteElementProps
} from 'react-hook-form-mui';
import { countries, getCountryInfo } from '@/utils/countries';
import { useLingui } from '@lingui/react';

export type CountrySelectElementProps = Omit<
  AutocompleteElementProps,
  'options' | 'transform'
>;

const options = [null, ...countries];

/**
 * Displays a select input for choosing a country from the list of countries.
 * Should correspond to a string value - name of the country or null
 * @param autocompleteProps - Props passed down to base autocomplete component
 * @param rest - The rest props for the form controlled autocomplete elements component.
 */
export function CountrySelectElement({
  autocompleteProps,
  ...rest
}: CountrySelectElementProps) {
  const { i18n } = useLingui();

  return (
    <AutocompleteElement
      options={options}
      transform={{
        input: (isoCode: string | null | undefined) =>
          isoCode ? getCountryInfo(isoCode) : null,
        output: (_, countryInfo: ICountry | null | undefined) =>
          countryInfo?.isoCode ?? null
      }}
      autocompleteProps={{
        getOptionLabel: (option) => {
          return option
            ? `${option.flag} ${option.name}`
            : i18n.t({
                id: `country-select-element.no-selection`,
                message: 'Select a country'
              });
        },
        ...autocompleteProps
      }}
      {...rest}
    />
  );
}
