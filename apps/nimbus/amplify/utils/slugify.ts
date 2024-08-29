/**
 * A utility class for generating and manipulating slugs.
 *
 * A slug is a URL-friendly string typically used to identify a resource
 * in a human-readable format. Slugs are often derived from titles or
 * other text, converting them into lowercase strings with words separated
 * by hyphens. They are commonly used in URLs, filenames, and other areas
 * where a clean, readable identifier is needed.
 *
 * Examples:
 * - "Hello World" -> "hello-world"
 * - "How to use GrowthDay" -> "how-to-use-growthday"
 */
export class Slugify {
  /**
   * Converts a given title string into a slug.
   *
   * @param title - The title to be converted into a slug.
   * @returns The generated slug.
   */
  static toSlug(title: string): string {
    return title
      .toLowerCase() // Convert to lowercase
      .trim() // Remove leading and trailing spaces
      .replace(/[^\w\s-]/g, '') // Remove all non-word characters except space and hyphen
      .replace(/[\s_-]+/g, '-') // Replace spaces, underscores, and hyphens with a single hyphen
      .replace(/^-+|-+$/g, ''); // Remove leading and trailing hyphens
  }

  /**
   * Adds a number to the end of the slug or increments the number at the end
   * to avoid collisions. If the input string is not already a valid slug, it
   * will be converted to a slug first.
   *
   * This method is useful for generating unique slugs when there are potential
   * conflicts (e.g., multiple resources with the same title). It appends a numeric
   * suffix to the slug, starting with "-2" and incrementing with each collision.
   *
   * @param slug - The slug to add a collision prevention suffix to.
   * @returns The updated slug with a numeric suffix.
   */
  static incrementCollisionSuffix(slug: string): string {
    let validSlug = slug;

    // If the slug doesn't match the expected slug format, slugify it
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      validSlug = this.toSlug(slug);
    }

    const collisionSuffixRegex = /-(\d+)$/;
    const match = validSlug.match(collisionSuffixRegex);

    if (match) {
      // If the slug already has a suffix, increment the number
      const number = parseInt(match[1], 10) + 1;
      return validSlug.replace(collisionSuffixRegex, `-${number}`);
    } else {
      // If no suffix is present, add the initial suffix -2
      return `${validSlug}-2`;
    }
  }
}
