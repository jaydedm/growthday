import { v5 as uuidV5 } from 'uuid';
import { OfferingProductModel } from '../appsync-models/offering';
import { SyncHandler } from '../sync-handler';
import { CreateOfferingProductInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';

export class OfferingProductHandler extends SyncHandler {
  constructor() {
    super(OfferingProductModel);
  }

  /**
   * Creates id from entry
   *
   * @param entry - The entry object.
   * @returns Generated id.
   * @throws If the offering id or product id is missing in the entry.
   */
  getId(entry: CreateOfferingProductInput): string {
    if (!entry.productId) {
      this.logger.error('Invalid entry: product id required', { entry });
      throw new Error('Invalid entry: product id required');
    }
    if (!entry.offeringId) {
      this.logger.error('Invalid entry: offering id required', { entry });
      throw new Error('Invalid entry: offering id required');
    }
    return uuidV5(entry.offeringId + entry.productId, UUID_NAMESPACE);
  }

  transform(entry: CreateOfferingProductInput): CreateOfferingProductInput {
    super.transform(entry);
    return {
      id: this.getId(entry),
      productId: entry.productId,
      offeringId: entry.offeringId
    };
  }
}
