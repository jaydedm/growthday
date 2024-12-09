import { toHTML } from '../../../../utils/html';
import { OfferingModel } from '../appsync-models/offering';
import { IOffering } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateOfferingInput, CreateOfferingProductInput } from '../types';
import { AssetHandler } from './asset';
import { OfferingProductHandler } from './offering-product';
import { ProductHandler } from './product';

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
      },
      hasOne: {
        media: {
          modelKey: 'offeringId',
          handler: new AssetHandler()
        }
      }
    });
  }

  static getId(entry: IOffering) {
    return entry.slugId;
  }

  async transformRawEntry(
    entry: IOffering
  ): Promise<OfferingAndOfferingProduct> {
    await super.transformRawEntry(entry);

    const offeringProducts: CreateOfferingProductInput[] = [];

    entry.products?.forEach((product) => {
      if (entry.id && (product.productId || product.priceId)) {
        offeringProducts.push({
          offeringId: OfferingHandler.getId(entry),
          productId: ProductHandler.getId(product)
        });
      }
    });

    const media = entry.media as any;

    if (media) {
      media.parentId = OfferingHandler.getId(entry);
    }

    return {
      ...entry,
      offeringProducts,
      media
    };
  }

  transform(entry: IOffering): CreateOfferingInput {
    super.transform(entry);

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
      readableTitle: entry.readableTitle ?? '',
      heading: toHTML(entry.heading),
      redirectUrl: entry.redirectUrl,
      type: entry.type || null,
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
      overrides
    };
  }
}
