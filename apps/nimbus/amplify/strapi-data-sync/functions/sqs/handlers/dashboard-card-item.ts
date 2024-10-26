import { DashboardCardItemModel } from '../appsync-models/dashboard';
import { IDailyFires, IFeaturedVideo } from '../strapi';
import { SyncHandler } from '../sync-handler';
import { CreateDashboardItemCardInput } from '../types';
import { DailyFireHandler } from './daily-fire';
import { FeaturedVideoHandler } from './featured-video';

export class DashboardCardItemHandler extends SyncHandler {
  constructor() {
    super(DashboardCardItemModel);
  }

  async transformRawEntry({
    dailyFire,
    featuredVideo,
    ...entry
  }: CreateDashboardItemCardInput & {
    dailyFire?: IDailyFires;
    featuredVideo?: IFeaturedVideo;
  }): Promise<CreateDashboardItemCardInput> {
    if (dailyFire) {
      const dfHandler = new DailyFireHandler();
      const dfResponse = await dfHandler.upsert(dailyFire);
      entry.entityId = dfResponse.id;
    }

    if (featuredVideo) {
      const fvHandler = new FeaturedVideoHandler();
      const fvResponse = await fvHandler.upsert(featuredVideo);
      entry.entityId = fvResponse.id;
    }
    this.logger.info('Final transformed raw entry', { entry });

    return entry;
  }
}
