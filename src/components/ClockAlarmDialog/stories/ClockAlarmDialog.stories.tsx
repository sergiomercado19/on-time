import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ClockAlarmDialog } from '../ClockAlarmDialog';

const meta = {
  title: 'Components/ClockAlarmDialog',
  component: ClockAlarmDialog,
  args: {
    open: true,
    timeFormat: '12h',
    shortcutName: 'OnTime Alarms',
    shortcutInstallUrl: 'https://www.icloud.com/shortcuts/5e8e6213a98f402f88a3be5ffecb6bc2',
    onClose: fn(),
    onSetAlarms: fn(),
    plan: {
      ok: true,
      timeZone: 'Australia/Sydney',
      alarms: [
        { label: 'Breakfast', scheduledAt: new Date('2026-01-09T20:30:00Z'), hour: 7, minute: 30, timezoneOffset: -660 },
      ],
    },
  },
} satisfies Meta<typeof ClockAlarmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SetAlarms: Story = {};
export const PreviewOnly: Story = { args: { onSetAlarms: undefined } };
export const NoActivities: Story = { args: { plan: { ok: false, reason: 'empty' } } };
