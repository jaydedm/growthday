import { getCdkContext } from './get-cdk-context';

/**
 * Builds the parameter store name based on the given resource type and name.
 *
 * @param {string} resourceType - The type of the resource.
 * @param {string} resourceName - The name of the resource.
 * @returns {string} The parameter store name.
 */
export function getParamStoreName(resourceType: string, resourceName: string): string {
  const {
    namespace,
    name,
    type
  } = getCdkContext();

  return `/amplify/${namespace}/${name}-${type}/${resourceType}/${resourceName}`;
}
