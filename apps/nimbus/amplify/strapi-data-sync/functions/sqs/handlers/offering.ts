import { v5 as uuidV5 } from 'uuid';
import { toHTML } from '../../../../utils/html';
import { OfferingModel } from '../appsync-models/offering';
import { IOffering } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateOfferingInput, CreateOfferingProductInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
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

  static getId(entry: IOffering) {
    return uuidV5('Offering' + entry.id, UUID_NAMESPACE);
  }

  async transformRawEntry(
    entry: IOffering
  ): Promise<OfferingAndOfferingProduct> {
    await super.transformRawEntry(entry);

    const offeringProducts: CreateOfferingProductInput[] = [];

    entry.products?.forEach((product) => {
      if (entry.id && product.stripePriceId) {
        offeringProducts.push({
          offeringId: OfferingHandler.getId(entry),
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

    const features = (entry.features || [])
      .filter((feature) => feature)
      .map((feature): NonNullable<CreateOfferingInput['features']>[number] => ({
        title: toHTML(feature.title),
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
      id: OfferingHandler.getId(entry),
      title: entry.title,
      image: entry.image
        ? {
            height: entry.image.height,
            width: entry.image.width,
            url: entry.image.url,
            cdnId: ''
          }
        : null,
      description: toHTML(entry.description),
      cta: entry.cta,
      features,
      overrides
    };
  }
}
