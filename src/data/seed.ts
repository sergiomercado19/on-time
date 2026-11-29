import type { AppState, RoutineTemplate, ScheduleVersion } from '../types';
import { createId } from '../utils/id';

function steps(list: [string, number][]) {
  return list.map(([label, durationMins]) => ({ id: createId(), label, durationMins }));
}

export function createSeedState(): AppState {
  const schedules: ScheduleVersion[] = [
    {
      id: createId(),
      name: '8:00 AM Office',
      anchorLabel: 'Arrive at Office',
      anchorTime: '08:00',
      steps: steps([
        ['Wake up & stretch', 10],
        ['Shower', 15],
        ['Get dressed', 10],
        ['Breakfast & coffee', 20],
        ['Pack bag & lunch', 5],
        ['Commute', 30],
      ]),
    },
    {
      id: createId(),
      name: '9:30 AM Late Start',
      anchorLabel: 'Arrive at Office',
      anchorTime: '09:30',
      steps: steps([
        ['Wake up', 5],
        ['Morning walk', 25],
        ['Shower', 15],
        ['Get dressed', 10],
        ['Slow breakfast', 25],
        ['Commute', 30],
      ]),
    },
    {
      id: createId(),
      name: 'Gym Morning',
      anchorLabel: 'Arrive at Office',
      anchorTime: '08:30',
      steps: steps([
        ['Wake up & hydrate', 5],
        ['Drive to gym', 15],
        ['Workout', 45],
        ['Shower & change at gym', 15],
        ['Protein breakfast', 10],
        ['Drive to office', 20],
      ]),
    },
    {
      id: createId(),
      name: 'Red-Eye Flight',
      anchorLabel: 'Boarding closes',
      anchorTime: '01:00',
      steps: steps([
        ['Wake up', 10],
        ['Final pack & lock up', 15],
        ['Rideshare to airport', 35],
        ['Bag drop & security', 30],
        ['Walk to gate', 10],
      ]),
    },
  ];

  const routines: RoutineTemplate[] = [
    {
      id: createId(),
      name: 'Standard Morning Prep',
      steps: [
        { label: 'Shower', durationMins: 15 },
        { label: 'Get dressed', durationMins: 10 },
        { label: 'Breakfast', durationMins: 20 },
      ],
    },
    {
      id: createId(),
      name: 'Out the Door',
      steps: [
        { label: 'Pack bag & keys', durationMins: 5 },
        { label: 'Lock up', durationMins: 2 },
        { label: 'Walk to car', durationMins: 3 },
      ],
    },
    {
      id: createId(),
      name: 'Quick Workout',
      steps: [
        { label: 'Warm up', durationMins: 5 },
        { label: 'Strength circuit', durationMins: 25 },
        { label: 'Cool down', durationMins: 5 },
      ],
    },
  ];

  return { schedules, activeScheduleId: schedules[0].id, routines };
}
