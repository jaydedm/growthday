import { OfferingStackModel } from '../appsync-models/offering';
import { IOfferingStack } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateOfferingStackInput } from '../types';
import { OfferingHandler } from './offering';
import { OfferingStackUpsellHandler } from './offering-stack-upsell';

export class OfferingStackHandler extends SyncHandler {
  constructor() {
    super(OfferingStackModel, {
      hasOne: {
        upsell: {
          modelKey: 'offeringStackId',
          handler: new OfferingStackUpsellHandler()
        }
      }
    });
  }

  static getId(entry: IOfferingStack) {
    return entry.slugId;
  }

  transform(entry: IOfferingStack): CreateOfferingStackInput {
    super.transform(entry);

    if (!entry.offering?.id) {
      this.logger.error('Invalid entry: offering id required', { entry });
      throw new Error('Invalid entry: offering id required');
    }

    return {
      id: OfferingStackHandler.getId(entry),
      readableTitle: entry.readableTitle,
      offeringId: OfferingHandler.getId(entry.offering),
      ...(entry.orderBump
        ? { orderBumpId: OfferingHandler.getId(entry.orderBump) }
        : {})
    };
  }
}
