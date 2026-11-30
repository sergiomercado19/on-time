import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import { fn } from 'storybook/test';
import { createSeedState } from '../../../data/seed';
import type { ActivityStep } from '../../../types';
import { computeStartTimes, findLiveStepIndex, parseHHmm } from '../../../utils/time';
import { ScheduleTable } from '../ScheduleTable';

const sample = createSeedState().schedules[0];
const ANCHOR = sample.anchorTime;

const meta = {
  title: 'Components/ScheduleTable',
  component: ScheduleTable,
  parameters: {
    docs: {
      description: {
        component:
          'The list of activities, earliest first, with the reverse-time maths applied. The bottom step ends at ' +
          'the target time and each step above starts its duration earlier, so start times update as soon as you ' +
          'change a duration or reorder. Times wrap past midnight.\n\n' +
          'Drag a ⠿ handle to reorder (pointer, touch, or keyboard: focus a handle, press **Space**, use the ' +
          'arrow keys, then **Space** again). Screen readers hear the moves announced. Only the rows scroll. On ' +
          'touch devices rows are deleted by swiping left instead of with a ✕ button (see **StepRow**).\n\n' +
          'The table is controlled; these stories keep the steps in local state, with the target fixed at ' +
          `${ANCHOR}.`,
      },
    },
  },
  args: {
    steps: sample.steps,
    computed: computeStartTimes(ANCHOR, sample.steps),
    timeFormat: '12h',
    liveIndex: -1,
    autoFocusStepId: null,
    onReorder: fn(),
    onRename: fn(),
    onDurationChange: fn(),
    onDelete: fn(),
    onDurationFocus: fn(),
  },
  argTypes: {
    timeFormat: { control: 'inline-radio', options: ['12h', '24h'] },
    steps: { control: false },
    computed: { control: false },
  },
  render: function Render(args) {
    const [steps, setSteps] = useState<ActivityStep[]>(args.steps);
    const computed = useMemo(() => computeStartTimes(ANCHOR, steps), [steps]);
    const update = (id: string, patch: Partial<ActivityStep>) =>
      setSteps((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    return (
      <div style={{ display: 'flex', flexDirection: 'column', width: 400, height: 420 }}>
        <ScheduleTable
          {...args}
          steps={steps}
          computed={computed}
          onReorder={(next) => {
            args.onReorder(next);
            setSteps(next);
          }}
          onRename={(id, label) => {
            args.onRename(id, label);
            update(id, { label });
          }}
          onDurationChange={(id, durationMins) => {
            args.onDurationChange(id, durationMins);
            update(id, { durationMins });
          }}
          onDelete={(id) => {
            args.onDelete(id);
            setSteps((list) => list.filter((s) => s.id !== id));
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof ScheduleTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sample morning routine. Rename, retime, reorder and delete steps. */
export const Default: Story = {};

/** The step in progress at 7:10 AM is highlighted. */
export const WithLiveStep: Story = {
  args: { liveIndex: findLiveStepIndex(computeStartTimes(ANCHOR, sample.steps), parseHHmm('07:10')) },
};

export const TwentyFourHour: Story = { args: { timeFormat: '24h' } };

export const Empty: Story = { args: { steps: [], computed: [] } };
