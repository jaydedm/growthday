import { getCdkContext } from '../../utils/get-cdk-context';

/**
 * Gets the resource name in the form:
 * {ResourceName}-{AmplifyBackendName}
 */
export function getResourceName(resource: string, length = 64) {
  const context = getCdkContext();
  return [resource, context.name].join('-').slice(0, length);
}

/**
 * Gets the resource name in the form:
 * {contextName}{ResourceName}
 */
export function getResourceNameWithContextPrefix(resource: string) {
  const context = getCdkContext();
  return `${context.name}${resource}`;
}
