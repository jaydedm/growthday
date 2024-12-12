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

    if (!entry.productId && !entry.priceId) {
      const msg = 'Invalid entry: either of product id or price id required';
      this.logger.error(msg, { entry });
      throw new Error(msg);
    }

    if (entry.priceId && !entry.productId) {
      const msg = 'Invalid entry: product id required if price id is defined';
      this.logger.error(msg, { entry });
      throw new Error(msg);
    }

    return {
      id: ProductHandler.getId(entry),
      name: entry.name ?? '',
      description: entry.description ?? '',
      productNamespace: entry.productNamespace?.name ?? '',
      store: entry.store,
      billingInterval: entry.billingInterval,
      businessUnit: entry.businessUnit,
      productCategory: entry.productCategory,
      priceId: entry.priceId,
      productId: entry.productId ?? '',
      subscriptionGroup: entry.subscriptionGroup,
      entitlements:
        entry.entitlements?.map((it) => {
          return {
            identifier: it.identifier,
            revenueCatEntitlementId: it.revenueCatEntitlementId
          };
        }) ?? []
    };
  }
}
