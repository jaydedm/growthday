/**
 * Generates a GraphQL query string from an array of field keys.
 *
 * This function takes an array of strings representing GraphQL field paths
 * and generates a formatted GraphQL query string. It handles both flat and
 * nested fields, creating a proper hierarchical structure in the query.
 *
 * @param keys - An array of strings representing GraphQL field paths.
 *               Each key can be a simple field name or a dot-notated path for nested fields.
 * @returns A formatted string representing the GraphQL query.
 *
 * @example
 * const keys = [
 *   'user.name',
 *   'user.email',
 *   'posts.title',
 *   'posts.content',
 *   'settings'
 * ];
 * const query = generateGraphQLQuery(keys);
 * console.log(query);
 * // Output:
 * // user {
 * //   name
 * //   email
 * // }
 * // posts {
 * //   title
 * //   content
 * // }
 * // settings
 */
export function generateGraphQLQuery(keys: string[]): string {
  // Validate input to ensure we're working with an array of strings
  // This helps catch errors early and provides clear feedback
  if (!Array.isArray(keys) || !keys.every((key) => typeof key === 'string')) {
    throw new Error('Input must be an array of strings');
  }

  // Create a nested object structure from the keys
  // This object will represent the hierarchical structure of our GraphQL query
  const fields: Record<string, any> = {};

  // Iterate through each key in the input array
  keys.forEach((key) => {
    // Split the key into parts based on dot notation
    // For example, 'user.profile.name' becomes ['user', 'profile', 'name']
    const parts = key.split('.');

    // Start at the root of our fields object
    let current = fields;

    // Traverse or create the nested structure for each part of the key
    parts.forEach((part, index) => {
      // If this part doesn't exist in our current object, create it
      if (!(part in current)) {
        // If it's the last part, set it to null (representing a leaf node)
        // Otherwise, set it to an empty object (representing a nested structure)
        current[part] = index === parts.length - 1 ? null : {};
      }

      // If the current part is an object (not a leaf node), move deeper into the structure
      if (current[part] !== null) {
        current = current[part];
      }
    });
  });

  // Helper function to recursively generate the query string
  function generateQueryString(
    obj: Record<string, any>,
    indent: string = ''
  ): string {
    let query = '';

    // Iterate through each key-value pair in the object
    for (const [key, value] of Object.entries(obj)) {
      if (value === null) {
        // If the value is null, it's a leaf node (simple field)
        // Add it to the query with the current indentation
        query += `${indent}${key}\n`;
      } else {
        // If the value is an object, it's a nested structure
        // Add the key, opening brace, nested fields, and closing brace
        query += `${indent}${key} {\n${generateQueryString(
          value,
          indent + '  '
        )}${indent}}\n`;
      }
    }

    return query;
  }

  // Generate the query string from our nested object structure
  // Trim the result to remove any leading or trailing whitespace
  return generateQueryString(fields).trim();
}
