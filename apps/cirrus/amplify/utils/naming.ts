import { Names, Stack } from 'aws-cdk-lib';
import { Construct } from 'constructs';

/**
 * Generates a unique resource name on a stack level, by appending stack name
 * suffix to resource name. For example, a resource `MyResource` on stack
 * `amplify-cirrus-stack-12345` will be named `MyResource-12345`.
 *
 * @param {Stack} stack - The stack object containing the stack name.
 * @param {string} resourceName - The base name of the resource.
 * @return {string} A unique resource name combining the base name and part of the stack name.
 */
export function nameUniquePerStack(stack: Stack, resourceName: string): string {
  const lastIndex = stack.stackName.lastIndexOf('-');

  return lastIndex === -1 || lastIndex === stack.stackName.length - 1
    ? `${resourceName}-${stack.stackName}`
    : `${resourceName}-${stack.stackName.substring(lastIndex + 1)}`;
}

/**
 * Generates a unique resource name by appending a unique suffix to
 * a given resource name prefix. IT's a simple wrapper on
 * CDK `Names.uniqueResourceName`.
 */
export function uniqueResourceName(
  scope: Construct,
  namePrefix: string
): string {
  return `${namePrefix}-${Names.uniqueId(scope)}`;
}
