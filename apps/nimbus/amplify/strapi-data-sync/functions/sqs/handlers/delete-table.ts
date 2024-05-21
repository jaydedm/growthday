import { SyncHandler } from "../sync-handler";

export class DeleteTableHandler extends SyncHandler {
  constructor(model: string) {
    super(model);
  }

  async deleteAll() {
    const items = await this.list({});

    const promises = items.map((item: any) => this.delete(item, true));

    await Promise.all(promises);
  }
}
