import { OfferingModel } from '../appsync-models/offering';
import { IOffering } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateOfferingInput, CreateOfferingProductInput } from '../types';
import { OfferingProductHandler } from './offering-product';

type OfferingAndOfferingProduct = IOffering & {
  offeringProducts: CreateOfferingProductInput[];
};

export class OfferingHandler extends SyncHandler {
  constructor() {
    super(OfferingModel, {
      hasMany: {
        offeringProducts: {
          modelKey: 'offeringId',
          handler: new OfferingProductHandler()
        }
      }
    });
  }

  async transformRawEntry(
    entry: IOffering
  ): Promise<OfferingAndOfferingProduct> {
    await super.transformRawEntry(entry);

    const offeringProducts: CreateOfferingProductInput[] = [];

    entry.products?.forEach((product) => {
      if (entry.slugId && product.stripePriceId) {
        offeringProducts.push({
          offeringId: entry.slugId,
          productId: product.stripePriceId
        });
      }
    });

    return {
      ...entry,
      offeringProducts
    };
  }

  transform(entry: IOffering): CreateOfferingInput {
    super.transform(entry);

    if (!entry.slugId) {
      this.logger.error('Invalid entry: slug is required', { entry });
      throw new Error('Invalid entry: slug is required');
    }

    const features = (entry.features || [])
      .filter((feature) => feature)
      .map((feature): NonNullable<CreateOfferingInput['features']>[number] => ({
        title: feature.title,
        icon: feature.icon
      }));

    const overrides: CreateOfferingInput['overrides'] = {
      ...(entry.overrides?.skipCreditCard
        ? { skipCreditCard: entry.overrides.skipCreditCard }
        : {}),

      ...(entry.overrides?.trialFrequency
        ? { trialFrequency: entry.overrides.trialFrequency }
        : {}),

      ...(entry.overrides?.trialDuration
        ? { trialDuration: entry.overrides.trialDuration }
        : {})
    };

    return {
      title: entry.title,
      slugId: entry.slugId,
      isDefault: entry.isDefault,
      image: entry.image
        ? {
            height: entry.image.height,
            width: entry.image.width,
            url: entry.image.url
          }
        : null,
      description: entry.description,
      cta: entry.cta,
      features,
      overrides
    };
  }
}
