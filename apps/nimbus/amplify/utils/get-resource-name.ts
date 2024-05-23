import { getCdkContext } from "./get-cdk-context";

export function getResourceName(resourceName: string) {
  const context = getCdkContext();
  return `${context.name}${resourceName}`;
}

export function getSearchResourceName(
  table: string,
  input: string,
  length = 32,
) {
  const context = getCdkContext();
  return [table.toLowerCase(), context.name, ...(input ? [input] : [])]
    .join("-")
    .slice(0, length);
}
