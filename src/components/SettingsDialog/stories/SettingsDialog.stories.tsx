import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { DEFAULT_SETTINGS, normalizeSettings } from '../../../data/settings';
import { createSeedState } from '../../../data/seed';
import { SettingsDialog } from '../SettingsDialog';

const meta = {
  title: 'Components/SettingsDialog',
  component: SettingsDialog,
  parameters: {
    docs: {
      description: {
        component:
          'Full-screen settings, opened from the gear in the header. Changes apply immediately (there’s no save ' +
          'step); **Done** just closes it.\n\n' +
          '- **Appearance**: colour palette, light/dark theme, and 12- or 24-hour time.\n' +
          '- **Steps**: the default duration for new steps and the three quick-adjust chip amounts.\n' +
          '- **Reminders**: how early the “Remind me” calendar alert fires.\n' +
          '- **Sleep**: recommended sleep (6–10 h, default 8 h), used for the bedtime on morning targets.\n' +
          '- **Data**: export a JSON backup, import one (after confirming), or reset all schedules.\n\n' +
          'In this story the settings live in the story’s args, so the Appearance options don’t restyle ' +
          'Storybook; use the toolbar’s **Theme** and **Palette** for that.',
      },
    },
  },
  args: {
    open: false,
    settings: DEFAULT_SETTINGS,
    state: createSeedState(),
    onClose: fn(),
    onChange: fn(),
    onImport: fn(),
    onReset: fn(),
    onNotify: fn(),
  },
  argTypes: { state: { control: false } },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <>
        <button type="button" className="btn btn--primary" onClick={() => updateArgs({ open: true })}>
          Open settings
        </button>
        <SettingsDialog
          {...args}
          onClose={() => {
            args.onClose();
            updateArgs({ open: false });
          }}
          onChange={(patch) => {
            args.onChange(patch);
            updateArgs({ settings: normalizeSettings({ ...args.settings, ...patch }) });
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof SettingsDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Every setting changed from its default. */
export const Customised: Story = {
  args: {
    settings: {
      palette: 'rose',
      theme: 'dark',
      timeFormat: '24h',
      defaultDurationMins: 15,
      quickAdjustMins: [-10, 1, 15],
      reminderLeadMins: 10,
      sleepMins: 7 * 60 + 30,
    },
  },
};
