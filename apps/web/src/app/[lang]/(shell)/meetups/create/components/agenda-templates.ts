import { msg } from '@lingui/macro';
import type { MessageDescriptor } from '@lingui/core';

export type AgendaTemplate = {
  id: number;
  title: MessageDescriptor;
  description: MessageDescriptor[];
};

export const agendaTemplates: AgendaTemplate[] = [
  {
    id: 6,
    title: msg({
      id: 'meetups.create.agenda-template.gratitude-conversation.title',
      message: 'Gratitude Conversation'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.gratitude-conversation.1',
        message: 'What are you most grateful for at this stage of your life?'
      }),
      msg({
        id: 'meetups.create.agenda-template.gratitude-conversation.2',
        message:
          "How do you reflect on what you are grateful for - what's your gratitude practice?"
      }),
      msg({
        id: 'meetups.create.agenda-template.gratitude-conversation.3',
        message:
          'Who has made the greatest difference in your life and what did you learn from them?'
      }),
      msg({
        id: 'meetups.create.agenda-template.gratitude-conversation.4',
        message:
          'Who could you surprise with a note of gratitude and what would you say?'
      }),
      msg({
        id: 'meetups.create.agenda-template.gratitude-conversation.5',
        message: 'What are you looking forward to in the next few months?'
      })
    ]
  },
  {
    id: 7,
    title: msg({
      id: 'meetups.create.agenda-template.leadership-development.title',
      message: 'Leadership Development'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.leadership-development.1',
        message: 'When you think of great leadership, who do you think of?'
      }),
      msg({
        id: 'meetups.create.agenda-template.leadership-development.2',
        message: 'What does a great leader do to motivate others?'
      }),
      msg({
        id: 'meetups.create.agenda-template.leadership-development.3',
        message: 'What is your personal vision for leading others right now?'
      }),
      msg({
        id: 'meetups.create.agenda-template.leadership-development.4',
        message: "What's 3 things you could work on to become a better leader?"
      })
    ]
  },
  {
    id: 8,
    title: msg({
      id: 'meetups.create.agenda-template.status-meeting.title',
      message: 'Status Meeting'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.status-meeting.1',
        message:
          "What WINS happened last week or this week that you'd like to share?"
      }),
      msg({
        id: 'meetups.create.agenda-template.status-meeting.2',
        message: 'What are your WORK priorities this week?'
      }),
      msg({
        id: 'meetups.create.agenda-template.status-meeting.3',
        message: 'What decisions or support do you need to move ahead?'
      }),
      msg({
        id: 'meetups.create.agenda-template.status-meeting.4',
        message: "Anything else you'd like to share?"
      })
    ]
  },
  {
    id: 9,
    title: msg({
      id: 'meetups.create.agenda-template.motivation-conversation.title',
      message: 'Motivation Conversation'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.motivation-conversation.1',
        message:
          'Are you as motivated as you want to be in your life right now? Why or why not?'
      }),
      msg({
        id: 'meetups.create.agenda-template.motivation-conversation.2',
        message:
          'Describe a time when you were most motivated. What were you focused on?'
      }),
      msg({
        id: 'meetups.create.agenda-template.motivation-conversation.3',
        message: 'What do you feel helps make someone feel more motivated?'
      }),
      msg({
        id: 'meetups.create.agenda-template.motivation-conversation.4',
        message:
          "What is a routine you'd like to try to summon more daily motivation in your life?"
      })
    ]
  },
  {
    id: 10,
    title: msg({
      id: 'meetups.create.agenda-template.wellness-habits.title',
      message: 'Wellness Habits'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.wellness-habits.1',
        message:
          'What habits help you stay healthy mentally, emotionally and physically?'
      }),
      msg({
        id: 'meetups.create.agenda-template.wellness-habits.2',
        message: 'What situations, thoughts or habits cause you to feel unwell?'
      }),
      msg({
        id: 'meetups.create.agenda-template.wellness-habits.3',
        message: 'What are you struggling with right now?'
      }),
      msg({
        id: 'meetups.create.agenda-template.wellness-habits.4',
        message:
          'What are 3 things you can do to improve your overall wellness and energy in life?'
      })
    ]
  },
  {
    id: 11,
    title: msg({
      id: 'meetups.create.agenda-template.becoming-better-communicators.title',
      message: 'Becoming Better Communicators'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.becoming-better-communicators.1',
        message:
          'When you think of a great communicator, who comes to your mind? What made them a great communicator?'
      }),
      msg({
        id: 'meetups.create.agenda-template.becoming-better-communicators.2',
        message: 'What does a great communicator do to connect with others?'
      }),
      msg({
        id: 'meetups.create.agenda-template.becoming-better-communicators.3',
        message:
          "Has there been a recent situation where you've struggled to communicate with someone else? What was happening there and how was it resolved? What could have gone better?"
      }),
      msg({
        id: 'meetups.create.agenda-template.becoming-better-communicators.4',
        message:
          "What's 3 things you could work on to become a better communicator?"
      })
    ]
  },
  {
    id: 12,
    title: msg({
      id: 'meetups.create.agenda-template.resilience-conversation.title',
      message: 'Resilience Conversation'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.resilience-conversation.1',
        message: 'What does resilience mean to you?'
      }),
      msg({
        id: 'meetups.create.agenda-template.resilience-conversation.2',
        message:
          'What was a difficult situation you feel you persevered through well?'
      }),
      msg({
        id: 'meetups.create.agenda-template.resilience-conversation.3',
        message: 'What keeps you strong and optimistic when times are tough?'
      }),
      msg({
        id: 'meetups.create.agenda-template.resilience-conversation.4',
        message:
          "What's a situation that is challenging you right now and how would your best self deal with it?"
      })
    ]
  },
  {
    id: 13,
    title: msg({
      id: 'meetups.create.agenda-template.improving-family-life.title',
      message: 'Improving Family Life'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.improving-family-life.1',
        message: 'What do we do well as a family that makes us special?'
      }),
      msg({
        id: 'meetups.create.agenda-template.improving-family-life.2',
        message: 'Who in this family are you grateful for right now?'
      }),
      msg({
        id: 'meetups.create.agenda-template.improving-family-life.3',
        message: "What's one thing we could work on?"
      }),
      msg({
        id: 'meetups.create.agenda-template.improving-family-life.4',
        message:
          'How do you think you could make your family closer and more loving?'
      })
    ]
  },
  {
    id: 14,
    title: msg({
      id: 'meetups.create.agenda-template.confidence-conversation.title',
      message: 'Confidence Conversation'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.confidence-conversation.1',
        message:
          'Are you as confident as you want to be in your life right now? Why or why not?'
      }),
      msg({
        id: 'meetups.create.agenda-template.confidence-conversation.2',
        message:
          'Describe a time when you were most confident. What were you focused on?'
      }),
      msg({
        id: 'meetups.create.agenda-template.confidence-conversation.3',
        message: 'What do you feel helps make someone feel more confident?'
      }),
      msg({
        id: 'meetups.create.agenda-template.confidence-conversation.4',
        message:
          "What is a routine you'd like to try to summon more daily confidence in your life?"
      })
    ]
  },
  {
    id: 15,
    title: msg({
      id: 'meetups.create.agenda-template.goal-setting.title',
      message: 'Goal Setting'
    }),
    description: [
      msg({
        id: 'meetups.create.agenda-template.goal-setting.1',
        message: 'What are your top 3 goals for the future?'
      }),
      msg({
        id: 'meetups.create.agenda-template.goal-setting.2',
        message:
          'What personal strengths or skills will be required to achieve those goals?'
      }),
      msg({
        id: 'meetups.create.agenda-template.goal-setting.3',
        message: 'Who can help you or support you in achieving those goals?'
      }),
      msg({
        id: 'meetups.create.agenda-template.goal-setting.4',
        message:
          "What's the most important things you need to do to stay on track?"
      })
    ]
  }
];
