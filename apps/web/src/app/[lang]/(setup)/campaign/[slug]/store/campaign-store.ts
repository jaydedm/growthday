import { createStore } from 'zustand-x';

type CampaignStore = {
  loading: boolean;
};

export const campaignStore = createStore('campaign')<CampaignStore>({
  loading: false
});
