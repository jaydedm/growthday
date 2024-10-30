import { CampaignModel } from '../appsync-models/campaign';
import { ICampaign } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateCampaignInput } from '../types';
import { OfferingStackHandler } from './offering-stack';

export class CampaignHandler extends SyncHandler {
  constructor() {
    super(CampaignModel);
  }

  transform(entry: ICampaign): CreateCampaignInput {
    super.transform(entry);

    if (!entry.slugId) {
      this.logger.error('Invalid entry: campaign slugId required', { entry });
      throw new Error('Invalid entry: campaign slugId required');
    }

    if (!entry.offering_stack?.id) {
      this.logger.error('Invalid entry: campaign offering stack id required', {
        entry
      });
      throw new Error('Invalid entry: campaign offering stack id required');
    }

    return {
      id: entry.slugId,
      title: entry.title,
      isDefault: entry.isDefault,
      offeringStackId: OfferingStackHandler.getId(entry.offering_stack)
    };
  }
}
