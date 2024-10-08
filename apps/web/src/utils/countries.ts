import { Country } from 'country-state-city';

// List of all countries
export const countries = Country.getAllCountries();

/**
 * Utility to get country info from name
 * Converts the name into standard lowercase and indexes the internal country info map
 * @param isoCode - Iso code of the country
 */
export function getCountryInfo(isoCode: string) {
  return Country.getCountryByCode(isoCode);
}
