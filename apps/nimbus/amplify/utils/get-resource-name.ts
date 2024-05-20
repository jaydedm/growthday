import { getCdkContext } from "./get-cdk-context";

export function getResourceName(resourceName: string) {
  const context = getCdkContext();
  return `${context.name}${resourceName}`;
}
