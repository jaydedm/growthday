import { DashboardCardItemModel } from '../appsync-models/dashboard';
import { IDailyFires, IFeaturedVideo } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateDashboardItemCardInput } from '../types';
import { DailyFireHandler } from './daily-fire';
import { FeaturedVideoHandler } from './featured-video';

export class DashboardCardItemHandler extends SyncHandler {
  constructor() {
    super(DashboardCardItemModel, {
      hasMany: {
        dailyFire: {
          modelKey: 'entityId',
          handler: new DailyFireHandler()
        },
        featuredVideo: {
          modelKey: 'entityId',
          handler: new FeaturedVideoHandler()
        }
      }
    });
  }

  transform({
    dailyFire,
    featuredVideo,
    ...entry
  }: CreateDashboardItemCardInput & {
    dailyFire?: IDailyFires;
    featuredVideo?: IFeaturedVideo;
  }): CreateDashboardItemCardInput {
    super.transform(entry);

    this.logger.info('Final transformed entry', { entry });

    return entry;
  }
}
