import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { ScheduleToolbar } from '../ScheduleToolbar';

const meta = {
  title: 'Components/ScheduleToolbar',
  component: ScheduleToolbar,
  parameters: {
    docs: {
      description: {
        component:
          'Sits above the summary for the selected schedule. The name is edited inline (Enter or tapping away ' +
          'saves it). **Duplicate** copies the schedule so you only need to change its target, and **Delete** asks ' +
          'for confirmation first. Delete is disabled when only one schedule is left. Hover or focus a button for its tooltip.',
      },
    },
  },
  args: { name: '8:00 AM Office', canDelete: true, onRename: fn(), onDuplicate: fn(), onDelete: fn() },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div style={{ width: 400 }}>
        <ScheduleToolbar
          {...args}
          onRename={(name) => {
            args.onRename(name);
            updateArgs({ name });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof ScheduleToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The last remaining schedule can’t be deleted. */
export const OnlySchedule: Story = { args: { canDelete: false } };

export const Untitled: Story = { args: { name: '' } };
