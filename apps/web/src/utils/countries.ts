import { Country } from 'country-state-city';

// List of all countries
export const countries = Country.getAllCountries();

/**
 * Map of countries
 * @internal
 */
const countryMap = new Map(
  countries.map((country) => [country.name.toLowerCase(), country] as const)
);

/**
 * Utility to get country info from name
 * Converts the name into standard lowercase and indexes the internal country info map
 * @param countryName - Name of the country
 */
export function getCountryInfo(countryName: string) {
  return countryMap.get(countryName.toLowerCase()) ?? null;
}
