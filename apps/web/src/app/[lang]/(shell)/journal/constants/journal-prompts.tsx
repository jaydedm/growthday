import { JournalType } from '@/__generated__/API';
import { EveningReviewIcon } from '@/assets/icons/journal/evening-review';
import { GrowthPromptsIcon } from '@/assets/icons/journal/growth-prompts';
import { MonthlyReviewIcon } from '@/assets/icons/journal/monthly-review';
import { MorningMindsetIcon } from '@/assets/icons/journal/morning-mindset';
import { WeeklyReviewIcon } from '@/assets/icons/journal/weekly-review';
import { CustomIcon } from '@/assets/icons/journal/custom';
import { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/macro';
import { SvgIconProps } from '@mui/material';
import { ComponentType } from 'react';

export type JournalPrompt = {
  id: JournalType;
  icon: ComponentType<SvgIconProps>;
  title: MessageDescriptor;
  isHidden?: boolean;
};

export const journalPrompts: JournalPrompt[] = [
  {
    id: JournalType.CUSTOM,
    icon: CustomIcon,
    title: msg({ id: 'journal.custom.title', message: 'Custom' }),
    isHidden: true,
  },
  {
    id: JournalType.MORNING_MINDSET,
    icon: MorningMindsetIcon,
    title: msg({
      id: 'journal.morningMindset.title',
      message: 'Morning Mindset',
    }),
  },
  {
    id: JournalType.EVENING_REVIEW,
    icon: EveningReviewIcon,
    title: msg({
      id: 'journal.eveningReview.title',
      message: 'Evening Review',
    }),
  },
  {
    id: JournalType.GROWTH_PROMPT,
    icon: GrowthPromptsIcon,
    title: msg({
      id: 'journal.growthPrompts.title',
      message: 'Growth Prompts',
    }),
  },
  {
    id: JournalType.WEEKLY_REVIEW,
    icon: WeeklyReviewIcon,
    title: msg({ id: 'journal.weeklyReview.title', message: 'Weekly Review' }),
  },
  {
    id: JournalType.MONTHLY_REVIEW,
    icon: MonthlyReviewIcon,
    title: msg({
      id: 'journal.monthlyReview.title',
      message: 'Monthly Review',
    }),
  },
];

export const journalPromptQuestions: Record<JournalType, MessageDescriptor[]> =
  {
    [JournalType.MORNING_MINDSET]: [
      msg({
        id: 'journal.morningMindset.prompt1',
        message: `One thing I can get excited about today is ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt2',
        message: `If one word could describe the kind of person I want to be today, then that word is ... and I chose it because ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt3',
        message: `Someone who needs me on my A-game today is ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt4',
        message: `A situation that might stress me out or trip me up today could be ... and the way my best self would deal with that is...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt5',
        message: `Someone I could surprise with a note, gift, or sign of appreciation is ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt6',
        message: `One action I could take today to demonstrate excellence or real value is ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt7',
        message: `One thing I could do today that is a little outside of my comfort zone is ...(try, ask for, express something,take a big step, etc)...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt8',
        message: `If I was a high performance coach looking at my life from a high level, I would tell myself to remember that ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt9',
        message: `The big projects I have to keep in mind that I want to take on, even if I can't act toward them today, are ...`,
      }),
      msg({
        id: 'journal.morningMindset.prompt10',
        message: `I would know that today was a great success if at the end of the day I did, said, or felt ...`,
      }),
    ],
    [JournalType.EVENING_REVIEW]: [
      msg({
        id: 'journal.eveningReview.prompt1',
        message: `A moment that I really appreciated today was ...`,
      }),
      msg({
        id: 'journal.eveningReview.prompt2',
        message: `A situation or task I handled well today was ...`,
      }),
      msg({
        id: 'journal.eveningReview.prompt3',
        message: `Something I realized or learned today was ...`,
      }),
      msg({
        id: 'journal.eveningReview.prompt4',
        message: `I could have made today even better if I ...`,
      }),
      msg({
        id: 'journal.eveningReview.prompt5',
        message: `Something that could have helped me feel more connected to others today would have been ...`,
      }),
      msg({
        id: 'journal.eveningReview.prompt6',
        message: `If I was my own high performance coach, I would tell myself this today ...`,
      }),
    ],
    [JournalType.GROWTH_PROMPT]: [
      msg({
        id: 'journal.growthPrompts.prompt1',
        message: `What are your intentions for today? What received most of your focus?`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt2',
        message: `The 3 people I am most grateful for in my life are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt3',
        message: `If I were to completely disregard the fears that hold me back and act in spite of them, I would...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt4',
        message: `If I wanted to bring together the positive and supportive people in my life, I could create this event to do it...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt5',
        message: `The 5 most important events that happened in my life that I am profoundly grateful for include....`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt6',
        message: `What's happening in your life today? What are you thinking about, feeling, or experiencing? How are your health, career, relationships, and mood?`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt7',
        message: `What decisions did you make? How are things turning out? What emotions came up for you today?`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt8',
        message: `What habits made your day better? What strengths did you exhibit today?`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt9',
        message: `What tasks or goals did you achieve that you feel good about?`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt10',
        message: `What did you learn about someone today, or are appreciating at this stage of your life?`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt11',
        message: `If you could describe my ideal future in 2-4 paragraphs, this is how I would describe it...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt12',
        message: `If I could describe the kind of person I want to be in 3 words, those words would be...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt13',
        message: `One person whom I need to reach out to, lead, care for, or work hard for on this day is... and what they need from me, and how I can show up for them is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt14',
        message: `A surprise gift, note, or sign of appreciation I could give to someone I love or care for is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt15',
        message: `Living purposefully, at this stage of my life, means that...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt16',
        message: `What makes me most confident is... and the way I "turn on" confidence when I need it is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt17',
        message: `A few habits that I need to start(or stick to better) in order to have more mental and physical energy every day include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt18',
        message: `An upcoming event or situation that might stress me out if I don't prepare well or remind myself to be intentional and in control of my thoughts and feelings is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt19',
        message: `An action I could take today to add real value to someone I love, care for, or lead would be...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt20',
        message: `The greatest opportunity in my life right now that I am so grateful for is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt21',
        message: `On my final days on this planet, I would love to know that during my lifetime I was always the type of person who...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt22',
        message: `If I were going to become even more proud of who I am, and I were going to live more congruently with that vision of myself, I would have to start....`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt23',
        message: `The things I've been telling myself that I should do have not yet become must do's because...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt24',
        message: `A family member or teammate who I've noticed is discouraged or dissatisfied lately is... and why I think that is, and what I can do to be of service is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt25',
        message: `I could have made today better for someone I love or care for if I had just done this...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt26',
        message: `The strengths and skills that I've developed over my life that I'm most proud of are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt27',
        message: `If I were going to become even more energized and health so that I had the mental, emotional, and physical energy and stamina I needed to achieve my purpose over the long term, I would have to start...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt28',
        message: `The achievements that I would be most proud of at the end of my life are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt29',
        message: `The main activities and projects that deserve my greatest focus right now, which will move me faster toward my goals and success, are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt30',
        message: `A few decisions that I could make soon that would demonstrate high standards or moral goodness to the people I love, care for, lead, or serve would include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt31',
        message: `Something that could've helped me feel more connected to other people lately would have been...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt32',
        message: `The goals I would love to achieve by the end of the next 12 months include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt33',
        message: `If I were going to have more authentic, intentional, and meaningful relationships with all the people around me, I would have to start...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt34',
        message: `If I were going to become even more influential with the people I care for the most and those I lead or serve, then I would have to do these things...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt35',
        message: `Some major events or projects that are coming up that will require me to be a great leader to those I influence are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt36',
        message: `The best lessons I've learned about other people lately are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt37',
        message: `The top 4 values that I hold most dear in my life are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt38',
        message: `If I were going to start feeling more care for and appreciated by those around me, I would have to ask people to...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt39',
        message: `One thing I could do today that is a little outside of my comfort zone is to (try, ask for, express, take a big step, etc)...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt40',
        message: `The goals I would love to achieve by the end of the next 3 years include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt41',
        message: `The attitude I'd like the people around me to adopt more of is...and the way that I could lead them to feel and demonstrate that attitude even more is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt42',
        message: `A big decision that I made or big risk that I took in my life that turned out really well for me was...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt43',
        message: `The person who I want to grow into and become in my life is the kind of person who...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt44',
        message: `If I were going to feel like I was making a real difference each day, these are things I would want to focus on or do more consistently...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt45',
        message: `If I could motivate or push others around me to higher standards of excellence, I would first start with...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt46',
        message: `A stressful event or issue I'm having in my relationships with a loved one is... and some ways that I could handle this issues or improve the relationship include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt47',
        message: `The hardest lesson I ever learned that ended up helping me in my life was...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt48',
        message: `The absolute most important projects that I'm working on this month include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt49',
        message: `If I were going to develop real mastery of specifc skills in my life or career, I would have to start learning and mastering these things...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt50',
        message: `If I were going to become more creative–thinking of new ideas and doing more things that energized my mind and passions–I would have to start...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt51',
        message: `The leadership principles that I believe are the most important to be demonstrating to the people I care for and influence right now are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt52',
        message: `Something I've said or done to someone I care for recently that I wish I could take back was...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt53',
        message: `A day in my recent life that just seemed so blessed or perfect was...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt54',
        message: `If I had to explain to someone I was mentoring what makes me happy and successful––or could make me even more happy and successful––I would say these things...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt55',
        message: `If I were going to enjoy my life even more and experience greater presence and depth in my everyday life, I would have to start...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt56',
        message: `The subject that I need to study more deeply in order to be more competent, capable, and valued is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt57',
        message: `Some areas in my life where I feel over committed as a leader are...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt58',
        message: `If I wanted to add more play and positive emotions into my most important relationship, I could do this by...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt59',
        message: `I feel most lucky about these things in my life right now...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt60',
        message: `In order to achieve my goals and manifest my ideal life, I'm going to have to show up each day as my best self. When I'm being my best––when I'm on my "A-game"––that's when I think, feel, or behave in these ways...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt61',
        message: `If I were going to feel more content and fulfilled in my everyday life, these things would have to change...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt62',
        message: `The things that I need to be even more consistent about in order to be happier and reach higher performance include...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt63',
        message: `A vision I have for my life, team, or organization that I need to enlist more people to join and support is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt64',
        message: `If, 10 years from now, the 3 closest people to me in my life were to describe me to other people, I would hope they say things like this about me...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt65',
        message: `A challenge I'm currently facing right now is ... I remember overcoming this type of challenge before when I ... I can use the same approach today by...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt66',
        message: `The next scary (but also *exciting*) step for my growth is to ...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt67',
        message: `If I were giving advice to someone in my situation in life right now, I would tell them to...{' '}`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt68',
        message: `When I really think about it, what I really want my life to stand for is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt69',
        message: `One recent time when my assumptions about something were wrong was... What I learned from that experience was...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt70',
        message: `Someone who has faced similar challenges to me, but who has found a way to rise to the occasion is... What I really admire about this person is...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt71',
        message: `One habit I've noticed about highly successful people is the way that they... One way that I can learn from them is to be more...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt72',
        message: `One habit I've noticed about extremely happy people is the way that they... One way that I can learn from them is to be more...`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt73',
        message: `The goal I hope I can accomplish more than anything else right now is . . . The obstacle standing in the way (within me) is . . . My plan to overcome that obstacle is to . . .`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt74',
        message: `A fitness or health goal that have right now is to ... One way that I can set up my environment to be less tempting and to help me achieve my goals is to . . .`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt75',
        message: `A productivity goal that have right now is to ... One way that I can set up my environment to be less distracting and to help me achieve my goals is to . . .`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt76',
        message: `A fitness or health goal that have right now is to ... One way that I can set up my environment to be more motivating and to help me achieve my goals is to . . .`,
      }),
      msg({
        id: 'journal.growthPrompts.prompt77',
        message: `A productivity goal that have right now is to ... One way that I can set up my environment to be more motivating and to help me achieve my goals is to . . .`,
      }),
    ],
    [JournalType.WEEKLY_REVIEW]: [
      msg({
        id: 'journal.weeklyReview.prompt1',
        message: `3 great things that happened to me last week were ...`,
      }),
      msg({
        id: 'journal.weeklyReview.prompt2',
        message: `The main struggle I faced this past week was... and if I were advising or mentoring someone dealing with the same struggle, I'd advise them to...`,
      }),
      msg({
        id: 'journal.weeklyReview.prompt3',
        message: `2 things I learned about myself this past week include ...`,
      }),
      msg({
        id: 'journal.weeklyReview.prompt4',
        message: `2 things I learned about others – partner, loved ones, friends, team, customers, etc. – include ...`,
      }),
      msg({
        id: 'journal.weeklyReview.prompt5',
        message: `One decision that I could have made last week to make my life better or to move ahead faster would have been ...`,
      }),
    ],
    [JournalType.MONTHLY_REVIEW]: [
      msg({
        id: 'journal.monthlyReview.prompt1',
        message: `3 great things that I made happen this past month were ...`,
      }),
      msg({
        id: 'journal.monthlyReview.prompt2',
        message: `3 things I learned about myself this past month were ...`,
      }),
      msg({
        id: 'journal.monthlyReview.prompt3',
        message: `3 things I learned about others were ...`,
      }),
      msg({
        id: 'journal.monthlyReview.prompt4',
        message: `My gratitude list for this past month includes these moments...`,
      }),
      msg({
        id: 'journal.monthlyReview.prompt5',
        message: `The main thing I could have done better this past month was ...`,
      }),
      msg({
        id: 'journal.monthlyReview.prompt6',
        message: `Someone I really connected to this past month was (describe the memory briefly) ...`,
      }),
      msg({
        id: 'journal.monthlyReview.prompt7',
        message: `The biggest decision I made this past month that I need to stick to was ...`,
      }),
    ],
    [JournalType.CUSTOM]: [
      msg({
        id: 'journal.custom.prompt1',
        message: ``,
      }),
    ],
  };
