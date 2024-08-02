import { getCdkContext } from './context';

/**
 * Gets the resource name in the form:
 * {ResourceName}-{AmplifyBackendName}
 */
export function getResourceName(resource: string, length = 64) {
  const context = getCdkContext();
  return [resource, context.name].join('-').slice(0, length);
}

/**
 * Gets the lowercase form of resource name:
 * {resource-name}-{amplify-backend-name}
 */
export function getLowercaseResourceName(resource: string, length = 64) {
  return getResourceName(resource, length).toLowerCase();
}
