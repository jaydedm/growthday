import { v5 as uuidV5 } from 'uuid';
import { ProductModel } from '../appsync-models/product';
import { IProduct } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateProductInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';

export class ProductHandler extends SyncHandler {
  constructor() {
    super(ProductModel);
  }

  static getId(entry: IProduct) {
    return uuidV5('Product' + entry.id, UUID_NAMESPACE);
  }

  transform(entry: IProduct): CreateProductInput {
    super.transform(entry);

    if (!entry.productSku && !entry.stripePriceId) {
      this.logger.error(
        'Invalid entry: either of product sku or stripe price id required',
        { entry }
      );
      throw new Error(
        'Invalid entry: either of product sku or stripe price id required'
      );
    }

    if (entry.stripePriceId && !entry.stripeProductId) {
      this.logger.error(
        'Invalid entry: stripe product id required if stripe price id is defined',
        { entry }
      );
      throw new Error(
        'Invalid entry: stripe product id required if stripe price id is defined'
      );
    }

    return {
      id: ProductHandler.getId(entry),
      readableTitle: entry.readableTitle ?? '',
      title: entry.title,
      source: entry.source,
      frequency: entry.frequency,
      stripePriceId: entry.stripePriceId,
      stripeProductId: entry.stripeProductId,
      productSku: entry.productSku,
      subscriptionGroup: entry.subscriptionGroup,
      subscriptionGroupOrder: entry.subscriptionGroupOrder,
      ...(entry.entitlement
        ? {
            entitlement: {
              identifier: entry.entitlement.identifier,
              revenueCatEntitlementId: entry.entitlement.revenueCatEntitlementId
            }
          }
        : {})
    };
  }
}
