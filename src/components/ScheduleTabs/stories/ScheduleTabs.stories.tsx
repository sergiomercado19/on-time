import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { createSeedState } from '../../../data/seed';
import { ScheduleTabs } from '../ScheduleTabs';

const { schedules } = createSeedState();

const meta = {
  title: 'Components/ScheduleTabs',
  component: ScheduleTabs,
  parameters: {
    docs: {
      description: {
        component:
          'Switches between saved schedule versions, such as a late start or a gym day. The tab list scrolls ' +
          'sideways and keeps the selected tab in view. It follows the ARIA tabs pattern: **←/→**, **Home** and ' +
          '**End** move between tabs. The **+** button creates a new schedule. Drag a tab to reorder it (press and ' +
          'hold first on touch screens), or press **Alt/Option + ←/→** to move the selected one.',
      },
    },
  },
  args: { schedules, activeId: schedules[0].id, onSelect: fn(), onCreate: fn(), onMove: fn() },
  argTypes: {
    activeId: { control: 'select', options: schedules.map((s) => s.id) },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div style={{ width: 400 }}>
        <ScheduleTabs
          {...args}
          onSelect={(id) => {
            args.onSelect(id);
            updateArgs({ activeId: id });
          }}
          onMove={(id, toIndex) => {
            args.onMove?.(id, toIndex);
            const next = args.schedules.filter((s) => s.id !== id);
            next.splice(toIndex, 0, args.schedules.find((s) => s.id === id)!);
            updateArgs({ schedules: next });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof ScheduleTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sample schedules; more than fit, so the list scrolls. */
export const Default: Story = {};

export const SingleSchedule: Story = { args: { schedules: schedules.slice(0, 1) } };

/** Schedules without a name show “Untitled”. */
export const UntitledSchedule: Story = {
  args: { schedules: [{ ...schedules[0], name: '' }, ...schedules.slice(1, 2)] },
};
