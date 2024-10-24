import { DashboardCardModel } from '../appsync-models/dashboard';
import { IDashboard } from '../strapi';
import { SyncHandler } from '../sync-handler';
import {
  CreateDashboardCardInput,
  CreateDashboardItemCardInput
} from '../types';
import {
  buildDailyfireCardItem,
  buildMorningReviewCardItem,
  buildChecklistCardItem,
  buildFeaturedVideoCardItem,
  buildEveningReviewCardItem
} from '../utils/dashboard-card-item-builder';
import { DashboardCardItemHandler } from './dashboard-card-item';

export class DashboardCardHandler extends SyncHandler {
  constructor() {
    super(DashboardCardModel, {
      hasMany: {
        children: {
          modelKey: 'date',
          handler: new DashboardCardItemHandler()
        }
      }
    });
  }

  async transformRawEntry(
    entry: IDashboard
  ): Promise<IDashboard & { children: CreateDashboardItemCardInput[] }> {
    await super.transformRawEntry(entry);

    const children: CreateDashboardItemCardInput[] = [];

    children.push(buildDailyfireCardItem(entry));
    children.push(buildMorningReviewCardItem(entry));
    children.push(buildChecklistCardItem(entry));
    children.push(buildFeaturedVideoCardItem(entry));
    children.push(buildEveningReviewCardItem(entry));

    const transformedEntry = {
      ...entry,
      children
    };

    console.log(
      `[transformedEntry ${this.modelName}] Transformed Entry `,
      JSON.stringify(transformedEntry, null, 2)
    );
    return transformedEntry;
  }

  transform(entry: IDashboard): CreateDashboardCardInput {
    super.transform(entry);

    if (!entry.date) {
      throw new Error(`Date is required: ${entry.id}`);
    }

    const transformedEntry: CreateDashboardCardInput = {
      date: entry.date
    };

    this.logger.info('Final transformed entry', { transformedEntry });

    return transformedEntry;
  }
}
