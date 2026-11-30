import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { QuickAdjustChips } from '../QuickAdjustChips';
import '../../StepRow/StepRow.css';

const meta = {
  title: 'Components/QuickAdjustChips',
  component: QuickAdjustChips,
  parameters: {
    docs: {
      description: {
        component:
          'One-tap duration adjustments that float above the focused minutes field (or below it when there’s no ' +
          'room), clamped to the visible screen and kept clear of the on-screen keyboard. The amounts come from ' +
          'Settings. Tapping a chip doesn’t move focus, so the keyboard stays open.\n\n' +
          'The chips find their field through its `data-duration-for` attribute, which must match `stepId`.',
      },
    },
  },
  args: { values: [-5, 5, 10], stepId: 'demo', onAdjust: fn() },
  render: function Render(args) {
    const [mins, setMins] = useState(15);
    return (
      <div style={{ paddingTop: 64 }}>
        <input
          className="row__duration"
          data-duration-for={args.stepId}
          aria-label="Duration in minutes"
          inputMode="numeric"
          value={mins}
          onChange={(e) => setMins(Number(e.target.value.replace(/\D/g, '')) || 0)}
          style={{ width: '4rem' }}
        />
        <QuickAdjustChips
          {...args}
          onAdjust={(delta) => {
            args.onAdjust(delta);
            setMins((m) => Math.max(0, m + delta));
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof QuickAdjustChips>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default amounts. Tap a chip to change the minutes. */
export const Default: Story = {};

export const CustomAmounts: Story = { args: { values: [-15, 1, 30] } };
