import { Logger } from '@aws-lambda-powertools/logger';

// List of valid country codes from https://en.wikipedia.org/wiki/List_of_country_calling_codes
const validCountryCodes = new Set([
  1, 7, 20, 27, 30, 31, 32, 33, 34, 36, 39, 40, 41, 43, 44, 45, 46, 47, 48, 49,
  51, 52, 53, 54, 55, 56, 57, 58, 60, 61, 62, 63, 64, 65, 66, 81, 82, 84, 86,
  90, 91, 92, 93, 94, 95, 98, 211, 212, 213, 216, 218, 220, 221, 222, 223, 224,
  225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239,
  240, 241, 242, 243, 244, 245, 246, 248, 249, 250, 251, 252, 253, 254, 255,
  256, 257, 258, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 290, 291,
  297, 298, 299, 350, 351, 352, 353, 354, 355, 356, 357, 358, 359, 370, 371,
  372, 373, 374, 375, 376, 377, 378, 379, 380, 381, 382, 383, 385, 386, 387,
  389, 420, 421, 423, 500, 501, 502, 503, 504, 505, 506, 507, 508, 509, 590,
  591, 592, 593, 594, 595, 596, 597, 598, 599, 670, 672, 673, 674, 675, 676,
  677, 678, 679, 680, 681, 682, 683, 685, 686, 687, 688, 689, 690, 691, 692,
  850, 852, 853, 855, 856, 870, 871, 872, 873, 874, 878, 880, 881, 882, 883,
  886, 888, 960, 961, 962, 963, 964, 965, 966, 967, 968, 970, 971, 972, 973,
  974, 975, 976, 977, 992, 993, 994, 995, 996, 998
]);
// Function to format a phone number

export function formatPhoneNumber(
  phoneNumber: string,
  countryCode: string = '1',
  logger?: Logger
): string | undefined {
  // Remove all non-numeric characters except for '+'
  let cleanedPhoneNumber = phoneNumber.replace(/[^+\d]/g, '');

  if (cleanedPhoneNumber.length === 0) {
    return undefined;
  }

  // If the phone number already begine with the + assume that is
  // includes the country code.  Otherwise we will construct it
  // from the phone number and country code.
  if (!cleanedPhoneNumber.startsWith('+')) {
    // Remove all non-numeric characters from the country code
    const numericCountryCode = countryCode.replace(/[^\d]/g, '');
    let cleanedCountryCode = numericCountryCode.substring(0, 3);

    // Convert cleanedCountryCode to a number and validate it against the list of valid country codes
    const countryCodeNumber = parseInt(cleanedCountryCode, 10);
    if (!validCountryCodes.has(countryCodeNumber)) {
      cleanedCountryCode = '1'; // Default back to 1 if the country code is not valid
    }

    cleanedPhoneNumber = `+${cleanedCountryCode}${cleanedPhoneNumber}`;
  }

  // Truncate the phone number if it exceeds the maximum length of 15 digits
  const maxLength = 15;
  cleanedPhoneNumber = cleanedPhoneNumber.substring(0, maxLength + 1);

  // Validate the E.164 format: must start with '+' and be up to 15 digits long
  const e164Regex = /^\+[1-9]\d{1,14}$/; ///^\+\d{1,15}$/;

  if (!e164Regex.test(cleanedPhoneNumber)) {
    logger?.error('Invalid phone number', { cleanedPhoneNumber });
    return undefined;
  }

  return cleanedPhoneNumber;
}
