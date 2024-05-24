/* eslint-disable react/jsx-key */
'use client';

import { WeeklyScoreName } from './score-names';
import { Trans } from '@lingui/macro';

export const weeklyHabits = {
  [WeeklyScoreName.clarity]: {
    Title: (
      <Trans id="life-scores.assessments.weekly.top-section.clarity.title">
        Seek Clarity
      </Trans>
    ),
    SubPrompts: [
      <Trans id="life-scores.assessments.weekly.prompts.clarity.1">
        I was intentional in how I acted this week
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.clarity.2">
        I knew the feelings I wanted to generate this week
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.clarity.3">
        I stayed focused as much as I wanted to
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.clarity.4">
        I made this week meaningful
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.clarity.5">
        I determined something I can get better at this week
      </Trans>,
    ],
  },
  [WeeklyScoreName.energy]: {
    Title: (
      <Trans id="life-scores.assessments.weekly.top-section.energy.title">
        Generate energy
      </Trans>
    ),
    SubPrompts: [
      <Trans id="life-scores.assessments.weekly.prompts.energy.1">
        I managed my energy well this week
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.energy.2">
        I chose to bring joy to this week
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.energy.3">
        I recharged throughout the week to stay energized
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.energy.4">
        I worked out this week
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.energy.5">
        I wound down well this week so I can sleep well
      </Trans>,
    ],
  },
  [WeeklyScoreName.necessity]: {
    Title: (
      <Trans id="life-scores.assessments.weekly.top-section.necessity.title">
        Raise necessity
      </Trans>
    ),
    SubPrompts: [
      <Trans id="life-scores.assessments.weekly.prompts.necessity.1">
        I was emotionally committed to excellence this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.necessity.2">
        I knew my &apos;why&apos; this week and worked for it.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.necessity.3">
        I cared about serving others this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.necessity.4">
        I hit my deadlines and finished my duties this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.necessity.5">
        I managed my self-talk to stay on my A-game.
      </Trans>,
    ],
  },
  [WeeklyScoreName.productivity]: {
    Title: (
      <Trans id="life-scores.assessments.weekly.top-section.productivity.title">
        Increase productivity
      </Trans>
    ),
    SubPrompts: [
      <Trans id="life-scores.assessments.weekly.prompts.productivity.1">
        I worked on things that mattered most this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.productivity.2">
        I progressed a major dream or goal this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.productivity.3">
        I avoided distractions well this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.productivity.4">
        I set intentions before each major activity this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.productivity.5">
        I fully engaged and enjoyed my efforts this week.
      </Trans>,
    ],
  },
  [WeeklyScoreName.influence]: {
    Title: (
      <Trans id="life-scores.assessments.weekly.top-section.influence.title">
        Develop influence
      </Trans>
    ),
    SubPrompts: [
      <Trans id="life-scores.assessments.weekly.prompts.influence.1">
        I was a role model this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.influence.2">
        I guided others to thinking well this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.influence.3">
        I challenged someone to grow this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.influence.4">
        I worked on myself this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.influence.5">
        I demonstrated caring for others this week.
      </Trans>,
    ],
  },
  [WeeklyScoreName.courage]: {
    Title: (
      <Trans id="life-scores.assessments.weekly.top-section.courage.title">
        Demonstrate courage
      </Trans>
    ),
    SubPrompts: [
      <Trans id="life-scores.assessments.weekly.prompts.courage.1">
        I dealt with fear or unknowns well this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.courage.2">
        I shared my real self with others this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.courage.3">
        I tried to stay confident this week.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.courage.4">
        I responded well and quickly to life&apos;s challenges.
      </Trans>,
      <Trans id="life-scores.assessments.weekly.prompts.courage.5">
        I took action despite work or risk.
      </Trans>,
    ],
  },
};
