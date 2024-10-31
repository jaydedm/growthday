import { IEntitlementCheck } from '../strapi/entitlement-check';

export function toRequiredEntitlements(
  input: IEntitlementCheck | undefined
): (string | null)[] {
  if (!input?.requiredEntitlements) return [];

  const entitlements: string[] = input.requiredEntitlements.map(
    (entitlement) => entitlement.identifier
  );

  return entitlements;
}
