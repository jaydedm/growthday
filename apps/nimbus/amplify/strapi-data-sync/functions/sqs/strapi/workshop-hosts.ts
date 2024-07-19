/**
 * Model definition for workshop-host
 */
export interface IWorkshopHosts {
  id: number;
  name: string;
  uuid: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
