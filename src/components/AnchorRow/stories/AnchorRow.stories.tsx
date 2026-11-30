import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { AnchorRow } from '../AnchorRow';

const meta = {
  title: 'Components/AnchorRow',
  component: AnchorRow,
  parameters: {
    docs: {
      description: {
        component:
          'The schedule’s fixed point: when you need to be somewhere (**Target time**) and what it is (**Goal**). ' +
          'Every start time is worked out backwards from here.\n\n' +
          'The time field is a native `<input type="time">`, so tapping it opens the system time picker. Native ' +
          'inputs format the value from the device locale, so the app draws the time over the field in the user’s ' +
          '12- or 24-hour setting; while focused (e.g. typing on desktop) the native text shows instead.',
      },
    },
  },
  args: { label: 'Arrive at Office', time: '08:00', timeFormat: '12h', onChange: fn() },
  argTypes: {
    time: { control: 'text', description: '24-hour `"HH:mm"`.' },
    timeFormat: { control: 'inline-radio', options: ['12h', '24h'] },
  },
  // Controlled component: feed edits back into the args so the story behaves like the app.
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div style={{ width: 360 }}>
        <AnchorRow
          {...args}
          onChange={(patch) => {
            args.onChange(patch);
            updateArgs({
              ...(patch.anchorLabel !== undefined && { label: patch.anchorLabel }),
              ...(patch.anchorTime !== undefined && { time: patch.anchorTime }),
            });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof AnchorRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwelveHour: Story = {};

/** The same value, shown in 24-hour time regardless of the browser’s locale. */
export const TwentyFourHour: Story = { args: { timeFormat: '24h', time: '18:30', label: 'Dinner' } };

/** An empty goal shows its placeholder. */
export const EmptyGoal: Story = { args: { label: '' } };
