import { v5 as uuidV5 } from 'uuid';
import { OfferingStackUpsellModel } from '../appsync-models/offering';
import { IOfferingStackUpsell } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateOfferingStackUpsellInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { OfferingHandler } from './offering';

type IOfferingStackUpsellWithParentId = IOfferingStackUpsell & {
  parentId?: string;
};

class OfferingStackUpsellBaseHandler extends SyncHandler {
  static getId(entry: IOfferingStackUpsellWithParentId) {
    return uuidV5(
      'OfferingStackUpsell' + (entry.parentId || '') + entry.id,
      UUID_NAMESPACE
    );
  }

  async transformRawEntry(
    entry: IOfferingStackUpsellWithParentId
  ): Promise<IOfferingStackUpsellWithParentId> {
    await super.transformRawEntry(entry);

    const entryId = OfferingStackUpsellHandler.getId(entry);

    return {
      ...entry,
      ...(entry.upsellYes
        ? { upsellYes: { ...entry.upsellYes, parentId: entryId } as any }
        : {}),
      ...(entry.upsellNo
        ? { upsellNo: { ...entry.upsellNo, parentId: entryId } as any }
        : {})
    };
  }

  transform(
    entry: IOfferingStackUpsellWithParentId
  ): Omit<CreateOfferingStackUpsellInput, 'offeringStackId'> {
    super.transform(entry);

    if (!entry.offering) {
      this.logger.error('Invalid entry: offering id required', {
        entry
      });
      throw new Error('Invalid entry: offering id required');
    }

    return {
      id: OfferingStackUpsellBaseHandler.getId(entry),
      offeringId: OfferingHandler.getId(entry.offering)
    };
  }
}

class OfferingStackUpsellNested3Handler extends OfferingStackUpsellBaseHandler {
  constructor() {
    super(OfferingStackUpsellModel);
  }
}

class OfferingStackUpsellNested2Handler extends OfferingStackUpsellBaseHandler {
  constructor() {
    super(OfferingStackUpsellModel, {
      hasOne: {
        upsellYes: {
          modelKey: 'upsellYesId',
          handler: new OfferingStackUpsellNested3Handler()
        },
        upsellNo: {
          modelKey: 'upsellNoId',
          handler: new OfferingStackUpsellNested3Handler()
        }
      }
    });
  }
}

class OfferingStackUpsellNested1Handler extends OfferingStackUpsellBaseHandler {
  constructor() {
    super(OfferingStackUpsellModel, {
      hasOne: {
        upsellYes: {
          modelKey: 'upsellYesId',
          handler: new OfferingStackUpsellNested2Handler()
        },
        upsellNo: {
          modelKey: 'upsellNoId',
          handler: new OfferingStackUpsellNested2Handler()
        }
      }
    });
  }
}

export class OfferingStackUpsellHandler extends OfferingStackUpsellBaseHandler {
  constructor() {
    super(OfferingStackUpsellModel, {
      hasOne: {
        upsellYes: {
          modelKey: 'upsellYesId',
          handler: new OfferingStackUpsellNested1Handler()
        },
        upsellNo: {
          modelKey: 'upsellNoId',
          handler: new OfferingStackUpsellNested1Handler()
        }
      }
    });
  }
}
