import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from '../../icons/icons';
import { Tooltip } from '../Tooltip';

const iconButton = (label: string, icon: 'content_copy' | 'settings' | 'delete', disabled = false) => (
  <button type="button" className="btn btn--ghost" aria-label={label} disabled={disabled} style={{ fontSize: 20 }}>
    <Icon name={icon} />
  </button>
);

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component:
          'A styled replacement for the native `title` tooltip. It appears on mouse hover after a short delay ' +
          '(instantly when moving between tooltipped controls) and on keyboard focus. It stays open while you ' +
          'hover it, closes on **Esc**, blur, pointer leave, press or scroll, and flips below the trigger when ' +
          'there’s no room above.\n\n' +
          'Wrap exactly one focusable trigger. The tooltip is linked with `aria-describedby` unless its text just ' +
          'repeats the trigger’s `aria-label`. Touch devices don’t hover, so the text must be something users can ' +
          'afford to miss.',
      },
    },
  },
  args: { text: 'Duplicate schedule', children: iconButton('Duplicate schedule', 'content_copy') },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hover the button, or Tab to it. */
export const Default: Story = {};

/** Adds information beyond the trigger's name, so it's announced as a description. */
export const Descriptive: Story = {
  args: {
    text: 'Add a reminder for your start time to your calendar',
    children: (
      <button type="button" className="btn btn--primary">
        Remind me
      </button>
    ),
  },
};

/** Disabled buttons still show their tooltip (it listens on the wrapper), which can explain why. */
export const DisabledTrigger: Story = {
  args: { text: 'Keep at least one schedule', children: iconButton('Delete schedule', 'delete', true) },
};
