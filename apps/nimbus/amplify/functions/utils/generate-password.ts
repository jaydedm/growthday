export function generatePassword(passwordLength = 8): string {
  const numbers = "0123456789";
  const symbols = "!@#$%^&*()_+-=[]{}|;:'\",.<>/?";
  const uppercaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercaseLetters = "abcdefghijklmnopqrstuvwxyz";

  const allCharacters = numbers + symbols + uppercaseLetters + lowercaseLetters;
  let password = "";

  // Ensure at least one character from each required group
  password += numbers.charAt(Math.floor(Math.random() * numbers.length));
  password += symbols.charAt(Math.floor(Math.random() * symbols.length));
  password += uppercaseLetters.charAt(
    Math.floor(Math.random() * uppercaseLetters.length)
  );
  password += lowercaseLetters.charAt(
    Math.floor(Math.random() * lowercaseLetters.length)
  );

  // Fill the rest of the password length with random characters from all groups
  for (let i = 4; i < passwordLength; i++) {
    password += allCharacters.charAt(
      Math.floor(Math.random() * allCharacters.length)
    );
  }

  // Shuffle the password to mix the characters
  password = password
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");

  return password;
}
