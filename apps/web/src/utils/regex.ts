/**
 * Regular expression to validate email addresses based on a shorter version of RFC 5322.
 * This regex checks for:
 * - Local part that does not contain special characters like <>()[]\\.,;:\s@"
 * - Optionally, the local part can contain dots separating alphanumeric characters
 * - An '@' symbol separating the local part from the domain part
 * - A domain part that can either be a set of numeric IP address blocks or
 *   alphanumeric domain names separated by dots and ending with a valid top-level domain
 *
 * Examples:
 * - Valid: "example@example.com", "user.name+tag+sorting@example.com"
 * - Invalid: "plainaddress", "@missingusername.com"
 */
export const EMAIL_REGEX =
  /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

/**
 * Regular expression to validate passwords with the following criteria:
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one digit
 * - At least one special character from the set !@#$%^&*()_+\-=\[\]{}|;:'",.<>\/?
 * - Minimum length of 8 characters
 *
 * Examples:
 * - Valid: "Password123!", "A1b2C3d4!"
 * - Invalid: "password", "PASSWORD123", "Password"
 */
export const PASSWORD_REGEX =
  /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#$%^&*()_+\-=\[\]{}|;:'",.<>\/?]).{8,}$/;

/**
 * Regular expression to validate ZIP codes.
 * This regex checks for:
 * - An empty string (to allow optional ZIP code fields)
 * - A string containing only digits (to match ZIP codes of any length)
 *
 * Examples:
 * - Valid: "", "12345", "987654321"
 * - Invalid: "123-456", "ABCDE"
 */
export const ZIPCODE_REGEX = /(^$)|(^\d+$)/;
