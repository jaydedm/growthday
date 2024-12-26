export interface LiveEvent {
  _id: string;
  id: string;
  createTimestamp: number;
  updateTimestamp: number;
  deleteTimestamp: number | null;
  uuid: string;
  eventNotes: string;
  pinned: boolean;
  eventNotePhotos: any | null;
  status: string;
  eventId: string;
  eventName: string | null;
  progress: number;
  registrations: any | null;
  noteTimestamp: number;
  complete: boolean;
  completedDate: number | null;
  watched: boolean;
  actions: any | null;
  coinsGrantedForParticipation: boolean;
  noteMigrated: boolean;
}

/// UAT EVENTS
export const uatEventLookup: Record<string, string> = {
  '22': 'brendon-burchard-on-confidence-replay',
  '23': 'dave-hollis-on-confidence-replay',
  '24': 'jonathan-fields-on-confidence-replay',
  '25': 'david-bach-on-confidence-with-money',
  '26': 'alex-ortner-on-tapping-into-confidence',
  '27': 'mel-robbins-on-confidence-replay',
  '28': 'jenna-kutcher-on-confidence-replay',
  '30': 'anthony-trucks-on-confidence-replay',
  '31': 'gloria-atanmo-on-confidence-replay',
  '32': 'march-GrowthDay',
  '36': 'dave-hollis-on-focus',
  '42': 'lisa-bilyeu-on-focus',
  '43': 'jonathan-fields-focus',
  '45': 'jenna-kutcher-on-focus',
  '46': 'gloria-atanmo-on-focus-and-discipline',
  '47': 'anthony-trucks-on-focus',
  '49': 'david-bach-1',
  '50': 'jessica-ortner-on-tapping-and-focus',
  '51': 'jamie-kern-lima-on-focus',
  '52': 'advanced-mindset-and-resilience',
  '55': 'brendon-surprise-guest-on-mindset',
  '56': 'david-bach-on-mindset',
  '57': 'mel-robbins-on-mindset',
  '58': 'jonathan-fields-on-mindset',
  '59': 'gloria-atanmo-on-mindset',
  '60': 'jenna-kutcher-on-mindset',
  '61': 'anthony-trucks-on-mindset',
  '62': 'jessica-ortner-on-mindset-replay',
  '66': 'free-event-automated-tests',
  '67': 'koya-webb-on-leadership',
  '68': 'jenna-kutcher-on-leadership',
  '69': 'jenna-kutcher-on-leadership-august',
  '70': 'brendon-burchard-on-creating-great-friendships',
  '71': 'brendon-burchard-on-productivity',
  '72': 'brendon-burchard-on-calm-striving-and-productivity',
  '73': 'mel-robbins-on-productivity',
  '74': 'paid-event-automated-tests',
  '90': 'test-dave-hollis-on-confidence-replay',
  '111': 'test-anthony-trucks-on-mindset',
  '112': 'free-event-starting-at-23',
  '113': 'test-anthony-trucks-on-mindset-27-april',
  '114': 'anthony-trucks-on-mindset-1',
  '115': 'mel-robbins-on-productivity-1',
  '116': 'anthony-trucks-on-life-changing-habits',
  '117': 'brendon-burchard-on-how-i-built-growth-day',
  '118': 'retired-brendon-burchard-on-how-i-built-growth-day',
  '119': 'retired-qa-workshop',
  '121': 'brendon-burchard-on-how-to-start-your-dream',
  '122': 'transformationweek-2023-day-2',
  '123': 'transformation-week-2023-day-3',
  '124': 'test-transformation-week-2023-day-3',
  '125': 'test-brendon-burchard-on-how-to-start-your-dream',
  '126': 'starter-onboarding-video',
  '127': 'pro-onboarding-video',
  '128': 'all-access',
  '130': 'growth-day-la-watch-party-with-brendon',
  '131': 'event-may2024',
  '132': 'test-event-100-a'
};
