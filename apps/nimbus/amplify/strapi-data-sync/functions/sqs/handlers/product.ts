import { ProductModel } from '../appsync-models/product';
import { IProduct } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateProductInput } from '../types';

export class ProductHandler extends SyncHandler {
  constructor() {
    super(ProductModel);
  }

  transform(entry: IProduct): CreateProductInput {
    super.transform(entry);

    if (!entry.stripePriceId) {
      this.logger.error('Invalid entry: stripe price id required', { entry });
      throw new Error('Invalid entry: stripe price id required');
    }

    if (!entry.stripeProductId) {
      this.logger.error('Invalid entry: stripe product id required', { entry });
      throw new Error('Invalid entry: stripe product id required');
    }

    return {
      frequency: entry.frequency,
      stripePriceId: entry.stripePriceId,
      stripeProductId: entry.stripeProductId,
      title: entry.title,
      readableTitle: entry.readableTitle ?? ''
    };
  }
}
