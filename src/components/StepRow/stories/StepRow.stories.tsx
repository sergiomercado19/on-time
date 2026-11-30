import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { parseHHmm } from '../../../utils/time';
import { StepRow } from '../StepRow';
import '../../ScheduleTable/ScheduleTable.css';

const meta = {
  title: 'Components/StepRow',
  component: StepRow,
  parameters: {
    docs: {
      description: {
        component:
          'One activity in the schedule: its calculated start time, an inline-editable name and its duration in ' +
          'minutes. The start time is computed by the table (it isn’t editable here). Focusing the minutes field ' +
          'selects it and, in the app, floats the quick-adjust chips above it.\n\n' +
          '- **Reorder**: drag the ⠿ handle (pointer, touch or keyboard). It only works inside a sortable list, ' +
          'so try it in **ScheduleTable**.\n' +
          '- **Delete**: with a mouse, a ✕ button sits at the end of the row. On touch devices (`swipeToDelete`) ' +
          'there’s no ✕, because it sat next to the minutes field and caused mis-taps: swipe the row left to reveal ' +
          '**Delete**, and tap anywhere else to close it. Swiping ignores the mouse, so use touch emulation in your ' +
          'browser’s dev tools, or **Tab** to the Delete button, which opens the row on focus.\n' +
          '- **Live**: the step in progress right now is highlighted with a **Now** badge.',
      },
    },
  },
  args: {
    step: { id: 'shower', label: 'Shower', durationMins: 15, startMins: parseHHmm('06:40') },
    timeFormat: '12h',
    isLive: false,
    autoFocus: false,
    swipeToDelete: false,
    onRename: fn(),
    onDurationChange: fn(),
    onDelete: fn(),
    onDurationFocus: fn(),
  },
  argTypes: {
    timeFormat: { control: 'inline-radio', options: ['12h', '24h'] },
  },
  decorators: [
    // Rows are sortable list items, laid out by the table's column grid.
    (Story, { args }) => (
      <div className="table" style={{ width: 400 }}>
        <DndContext>
          <SortableContext items={[args.step.id]}>
            <ol className="table__list">
              <Story />
            </ol>
          </SortableContext>
        </DndContext>
      </div>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <StepRow
        {...args}
        onRename={(id, label) => {
          args.onRename(id, label);
          updateArgs({ step: { ...args.step, label } });
        }}
        onDurationChange={(id, durationMins) => {
          args.onDurationChange(id, durationMins);
          updateArgs({ step: { ...args.step, durationMins } });
        }}
      />
    );
  },
} satisfies Meta<typeof StepRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The step happening now. */
export const Live: Story = { args: { isLive: true } };

/** The touch-device layout: no ✕ button; swipe left (or Tab to it) to reveal Delete. */
export const SwipeToDelete: Story = { args: { swipeToDelete: true } };

export const TwentyFourHour: Story = { args: { timeFormat: '24h' } };

/** An empty name shows its placeholder. */
export const Unnamed: Story = {
  args: { step: { id: 'new', label: '', durationMins: 10, startMins: parseHHmm('07:05') } },
};
