'use client';

import { User } from '@/types';

export type BrazeUserAttributes = {
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
};

/**
 * Sets user attributes for the Braze SDK based on the provided attributes object.
 * This function updates the Braze user profile with email, first name, last name,
 * and phone number if the SDK is available in the client environment.
 *
 * @param [attributes={}] - An object containing the user attributes
 * to be set on the Braze user profile. It may include:
 * - `email` (optional): The user's email address.
 * - `firstName` (optional): The user's first name.
 * - `lastName` (optional): The user's last name.
 * - `phoneNumber` (optional): The user's phone number.
 *
 * This function performs the following actions:
 * - Checks if the code is running in a browser and the Braze SDK is initialized.
 * - Retrieves the current Braze user object.
 * - Iterates over the provided attributes and sets the corresponding fields on the
 *   Braze user object:
 *   - Sets the email if the `email` attribute is provided.
 *   - Sets the firstName if the `firstName` attribute is provided.
 *   - Sets the lastName if the `lastName` attribute is provided.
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
        if (value) {
          switch (key) {
            case 'email':
              brazeUser.setEmail(value);
              break;
            case 'firstName':
              brazeUser.setFirstName(value);
              break;
            case 'lastName':
              brazeUser.setLastName(value);
              break;
            case 'phoneNumber':
              brazeUser.setPhoneNumber(value);
              break;
          }
        }
      }
    }
  }
}

/**
 * Updates Braze with changed user details from the session user.
 * Only sends updates when values are different from what's in the session user.
 *
 * @param attributes - New user details to compare against session user
 * @param user - Current user to check against
 */
export function setBrazeUserAttributesFromSession(
  attributes: Partial<User> = {},
  user?: Partial<User> | null
) {
  if (!user) return;

  const attributesToUpdate: BrazeUserAttributes = {};

  if (attributes.given_name && attributes.given_name !== user.given_name) {
    attributesToUpdate.firstName = attributes.given_name;
  }

  if (attributes.family_name && attributes.family_name !== user.family_name) {
    attributesToUpdate.lastName = attributes.family_name;
  }

  if (attributes.email && attributes.email !== user.email) {
    attributesToUpdate.email = attributes.email;
  }

  if (
    attributes.phone_number &&
    attributes.phone_number !== user.phone_number
  ) {
    attributesToUpdate.phoneNumber = attributes.phone_number;
  }

  setBrazeUserAttributes(attributesToUpdate);
}
