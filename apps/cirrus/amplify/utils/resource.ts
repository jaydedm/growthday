import { getCdkContext } from './context';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import { Stack } from 'aws-cdk-lib';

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

/**
 * Gets the resource name in the form:
 * {ResourceName}-{AccountId}-{Region}
 */
export function getResourceNameWithAccountSuffix(
  resource: string,
  stack: Stack
) {
  return [resource, stack.account, stack.region].join('-');
}

/**
 * Gets the lowercase form of resource name:
 * {resource-name}-{amplify-backend-name}
 */
export function getLowercaseResourceName(
  resource: string,
  length = 64
): string {
  return getResourceName(resource, length).toLowerCase();
}

/**
 * Gets the IAM role name in the form:
 * amplify-cirrus-{branch}-{RoleName}
 */
export function getRoleName(roleName: string) {
  const context = getCdkContext();
  return ['amplify', 'cirrus', context.name, roleName].join('-');
}

/**
 * Retrieves the resource name from the given ARN.
 *
 * @param {string} resourceArn - The ARN of the resource.
 * @return {string} - The resource name extracted from the ARN.
 */
export function getResourceNameFromArn(resourceArn: string): string {
  const lastIndex = resourceArn.lastIndexOf('/');
  return resourceArn.substring(lastIndex === -1 ? 0 : lastIndex + 1);
}

/**
 * Creates a new IAM role for a Lambda function.
 *
 * @param {Construct} scope - The construct stack.
 * @param {string} scopeId - The ID of the construct stack.
 *
 * @return {Role} - The created IAM role.
 */
export function createLambdaRole(scope: Construct, scopeId: string): iam.Role {
  // Define the IAM role for the Lambda function
  const role = new iam.Role(scope, `${scopeId}Role`, {
    assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    roleName: getResourceName(`${scopeId}Role`)
  });

  // Add basic Lambda execution policy to the role
  role.addManagedPolicy(
    iam.ManagedPolicy.fromAwsManagedPolicyName(
      'service-role/AWSLambdaBasicExecutionRole'
    )
  );

  return role;
}
