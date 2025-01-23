// Specific campaigns redirection from 2.0 to 3.0
// Reference: https://docs.google.com/spreadsheets/d/1bJ8MyxzFw5M_ap6hy6uzK4imSnsjhRveVLu69wyIlZM/edit?gid=1787241643#gid=1787241643
const campaignRedirects = [
  {
    source: '/signup/campaign/pl-annual-trial',
    destination: '/campaign/annual-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/pl-monthly-trial',
    destination: '/campaign/monthly-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/mastery-monthly-trial',
    destination: '/campaign/monthly-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/aa-trial',
    destination: '/campaign/annual-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/all-access-annual',
    destination: '/campaign/annual',
    permanent: false
  },
  {
    source: '/campaign/all-access-annual',
    destination: '/campaign/annual',
    permanent: false
  },
  {
    source: '/signup/campaign/mastery-monthly',
    destination: '/campaign/monthly',
    permanent: false
  },
  {
    source: '/signup/campaign/fb-mastery-monthly-trial',
    destination: '/campaign/monthly-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/mm-trial-4',
    destination: '/campaign/monthly-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/courses',
    destination: '/campaign/monthly-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/fb-mastery-monthly',
    destination: '/campaign/monthly',
    permanent: false
  },
  {
    source: '/signup/campaign/aa-trial-9',
    destination: '/campaign/annual-trial',
    permanent: false
  },
  {
    source: '/signup/campaign/mastery-monthly-10',
    destination: '/campaign/monthly',
    permanent: false
  }
];

// Auth routes redirection for 2.0 to 3.0 compatibility
const authRedirects = [
  {
    source: '/signup/campaign/:slug*',
    destination: '/campaign/:slug*',
    permanent: false
  },
  {
    source: '/live/:slug*',
    destination: '/signup/events/:slug*',
    permanent: false
  },
  {
    source: '/login',
    destination: '/sign-in',
    permanent: false
  },
  {
    source: '/signup',
    destination: '/sign-up',
    permanent: false
  },
  {
    source: '/sign-up',
    destination: 'https://www.growthday.com/',
    permanent: false,
    missing: [
      {
        type: 'query',
        key: 'forced',
        value: 'true'
      }
    ]
  }
];

// Learn routes redirection for 2.0 to 3.0 compatibility
const learnRedirects = [
  {
    source: '/challenges/available',
    destination: '/learn/challenges/active',
    permanent: false
  },
  {
    source: '/challenges/completed',
    destination: '/learn/challenges/completed',
    permanent: false
  },
  {
    source: '/challenges/view/:slug*',
    destination: '/learn/challenges/:slug*',
    permanent: false
  },
  {
    source: '/learn/dashboard/courses',
    destination: '/learn/courses',
    permanent: false
  },
  {
    source: '/learn/courses/continue',
    destination: '/learn/continue',
    permanent: false
  },
  {
    source: '/learn/course/:slug*',
    destination: '/learn/courses/:slug*',
    permanent: false
  },
  {
    source: '/learn/event/:slug*',
    destination: '/learn/replays/:slug*',
    permanent: false
  },
  {
    source: '/learn/dashboard/groups',
    destination: '/community/meetups/explore',
    permanent: false
  },
  {
    source: '/learn/workshops/upcoming',
    destination: '/learn/events',
    permanent: false
  }
];

// Profile routes redirection for 2.0 to 3.0 compatibility
// Reference: https://docs.google.com/document/d/1dxg5_hU4obLR9cGULxcgjNDy418IPCjguz9zcVX24IY/edit?tab=t.0
const profileRedirects = [
  {
    source: '/profile/my-profile',
    destination: '/profile',
    permanent: false
  },
  {
    source: '/profile/membership-and-billing',
    destination: '/settings/membership-and-billing',
    permanent: false
  },
  {
    source: '/gift',
    destination: '/settings/gift',
    permanent: false
  },
  {
    source: '/profile/gift',
    destination: '/settings/gift',
    permanent: false
  },
  {
    source: '/profile/coins',
    destination: '/leaderboard/coins',
    permanent: false
  },
  {
    source: '/profile/referral',
    destination: '/settings/referral',
    permanent: false
  },
  {
    source: '/profile/teams',
    destination: '/settings/teams',
    permanent: false
  },
  {
    source: '/profile/privacy',
    destination: '/settings/privacy',
    permanent: false
  },
  {
    source: '/profile/sign-in-and-security',
    destination: '/settings/sign-in-and-security',
    permanent: false
  }
];

// Specific share routes redirection
// Reference: https://docs.google.com/document/d/1dxg5_hU4obLR9cGULxcgjNDy418IPCjguz9zcVX24IY/edit?tab=t.0
const shareRedirects = [
  {
    source: '/dailyfire',
    destination: `/campaign/daily-fire`,
    permanent: false
  },
  {
    source: '/featured',
    destination: '/',
    permanent: false
  }
];

// License/Subscription routes redirection for 2.0 to 3.0 compatibility
const licenseRedirects = [
  {
    source: '/license/change-subscription',
    destination: '/settings/membership-and-billing#change-subscription',
    permanent: false
  }
];

const redirects = [
  ...campaignRedirects,
  ...authRedirects,
  ...learnRedirects,
  ...profileRedirects,
  ...shareRedirects,
  ...licenseRedirects
];

module.exports = redirects;
