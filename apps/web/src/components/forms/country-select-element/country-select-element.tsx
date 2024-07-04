'use client';

import { Country, ICountry } from 'country-state-city';
import {
  AutocompleteElement,
  AutocompleteElementProps,
} from 'react-hook-form-mui';
import { getCountryInfo } from '@/utils/countries';

const countries = Country.getAllCountries();

export type CountrySelectElementProps = Omit<
  AutocompleteElementProps,
  'options' | 'transform'
>;

/**
 * Displays a select input for choosing a country from the list of countries.
 * Should correspond to a string value - name of the country
 * @param autocompleteProps - Props passed down to base autocomplete component
 * @param rest - The rest props for the form controlled autocomplete elements component.
 */
export function CountrySelectElement({
  autocompleteProps,
  ...rest
}: CountrySelectElementProps) {
  return (
    <AutocompleteElement
      options={countries}
      transform={{
        input: (name: string | null | undefined) =>
          name ? getCountryInfo(name) : null,
        output: (_, countryInfo: ICountry | null | undefined) =>
          countryInfo?.name ?? '',
      }}
      autocompleteProps={{
        getOptionLabel: (option) => {
          return `${option.flag} ${option.name}`;
        },
        ...autocompleteProps,
      }}
      {...rest}
    />
  );
}
