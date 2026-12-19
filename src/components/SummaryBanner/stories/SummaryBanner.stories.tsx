import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { bedtimeMins, parseHHmm } from '../../../utils/time';
import { SummaryBanner } from '../SummaryBanner';

const meta = {
  title: 'Components/SummaryBanner',
  component: SummaryBanner,
  parameters: {
    docs: {
      description: {
        component:
          'The answer to “when do I need to start?”. Shows the first step’s start time, the total duration and the ' +
          'target. For morning targets (midnight to before noon) it also shows a **Sleep by** time: the start time ' +
          'minus the recommended sleep from Settings. **Remind me** downloads an `.ics` calendar reminder for the start time.\n\n' +
          'Times are minutes from midnight (0–1439); `anchorTime` is `"HH:mm"`.',
      },
    },
  },
  args: {
    startMins: parseHHmm('06:30'),
    bedtimeMins: bedtimeMins('08:00', parseHHmm('06:30'), 8 * 60),
    totalMins: 90,
    anchorLabel: 'Arrive at Office',
    anchorTime: '08:00',
    timeFormat: '12h',
    onExportIcs: fn(),
  },
  argTypes: {
    timeFormat: { control: 'inline-radio', options: ['12h', '24h'] },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 400 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SummaryBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A morning target, so the bedtime line is shown. */
export const MorningTarget: Story = {};

/** Afternoon and evening targets have no bedtime. */
export const EveningTarget: Story = {
  args: {
    startMins: parseHHmm('17:15'),
    bedtimeMins: null,
    totalMins: 45,
    anchorLabel: 'Dinner reservation',
    anchorTime: '18:00',
  },
};

export const TwentyFourHour: Story = { args: { timeFormat: '24h' } };

/** With no steps the start time is the target itself. */
export const NoSteps: Story = {
  args: { startMins: null, bedtimeMins: bedtimeMins('08:00', null, 8 * 60), totalMins: 0 },
};

export const IPhoneAlarmPreview: Story = { args: { onPreviewClockAlarms: fn() } };
