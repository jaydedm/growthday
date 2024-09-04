'use client';

import { getFirstAndLastName } from '@/utils/get-first-and-last-name';

export type BrazeUserAttributes = {
  email?: string;
  name?: string;
  phoneNumber?: string;
};

/**
 * Sets user attributes for the Braze SDK based on the provided attributes object.
 * This function updates the Braze user profile with email, name, and phone number
 * if the SDK is available in the client environment.
 *
 * @param [attributes={}] - An object containing the user attributes
 * to be set on the Braze user profile. It may include:
 * - `email` (optional): The user's email address.
 * - `name` (optional): The user's full name. This is split into first and last name
 *   using the `getFirstAndLastName` utility function.
 * - `phoneNumber` (optional): The user's phone number.
 *
 * This function performs the following actions:
 * - Checks if the code is running in a browser and the Braze SDK is initialized.
 * - Retrieves the current Braze user object.
 * - Iterates over the provided attributes and sets the corresponding fields on the
 *   Braze user object:
 *   - Sets the email if the `email` attribute is provided.
 *   - Splits the `name` attribute into first and last names using `getFirstAndLastName`
 *     and sets them accordingly.
 *   - Sets the phone number if the `phoneNumber` attribute is provided.
 *
 * Note: This function should only be used in a client-side environment where the Braze SDK
 * is available.
 */
export function setBrazeUserAttributes(attributes: BrazeUserAttributes = {}) {
  if (typeof window !== 'undefined' && window.braze) {
    const brazeUser = window.braze.getUser();
    if (brazeUser) {
      for (let [key, value] of Object.entries(attributes)) {
        switch (key) {
          case 'email':
            brazeUser.setEmail(value);
            break;
          case 'name':
            const { firstName, lastName } = getFirstAndLastName(value);
            if (firstName) {
              brazeUser.setFirstName(firstName);
            }
            if (lastName) {
              brazeUser.setLastName(lastName);
            }
            break;
          case 'phoneNumber':
            brazeUser.setPhoneNumber(value);
            break;
        }
      }
    }
  }
}
