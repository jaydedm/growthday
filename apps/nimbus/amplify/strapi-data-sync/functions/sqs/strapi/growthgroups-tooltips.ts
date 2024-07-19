/**
 * Model definition for growthgroups-tooltips
 */
export interface IGrowthgroupsTooltips {
  id: number;
  formAgenda?: string;
  formType?: string;
  formStyle?: string;
  addonUpgrade?: string;
  addonDowngrade?: string;
  addonPurchase?: string;
  detailsRsvpList?: string;
  detailsStatusRsvpLimit?: string;
  detailsStatusCancelled?: string;
  detailsStatusFull?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
