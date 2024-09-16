import { kebabCase } from 'lodash-es';

const generateRandomSuffix = (length: number) => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10); // Generates a random digit (0-9)
  }
  return result;
};

export function createSlug(
  str: string | null | undefined,
  randomSuffix?: boolean
) {
  if (!str) {
    return '';
  }
  // First, apply kebabCase
  let slug = kebabCase(str);

  // Replace any non-alphanumeric characters
  slug = slug.replace(/[^\p{L}\p{N}-]+/gu, '');

  return slug + (randomSuffix ? `-${generateRandomSuffix(4)}` : '');
}
