import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { useToast } from '../../../hooks/useToast';
import { Toast } from '../Toast';

const meta = {
  title: 'Components/Toast',
  component: Toast,
  parameters: {
    layout: 'fullscreen',
    // Fixed to the bottom of the screen, so docs show each story in its own frame.
    docs: {
      story: { inline: false, iframeHeight: 180 },
      description: {
        component:
          'Brief confirmation at the bottom of the screen, e.g. “Schedule duplicated”, optionally with an action ' +
          'such as **Undo**. It sits above the footer (the app sets `--toast-bottom`) and is an always-mounted ' +
          '`role="status"` live region, so screen readers announce each message. The `useToast` hook shows ' +
          'messages and hides them after about 2 seconds, or twice that when there’s an action.',
      },
    },
  },
  args: { toast: { id: 1, text: 'Schedule duplicated' }, onDismiss: fn() },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Message: Story = {};

export const WithAction: Story = {
  args: { toast: { id: 2, text: 'Step deleted', actionLabel: 'Undo', onAction: fn() } },
};

/** Driven by `useToast`, as in the app: messages hide themselves. */
export const Interactive: Story = {
  render: function Render() {
    const { toast, show, dismiss } = useToast();
    return (
      <div style={{ display: 'flex', gap: 8, padding: 16 }}>
        <button type="button" className="btn btn--primary" onClick={() => show('Schedule duplicated')}>
          Show message
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => show('Step deleted', { label: 'Undo', onAction: () => show('Step restored') })}
        >
          Show with Undo
        </button>
        <Toast toast={toast} onDismiss={dismiss} />
      </div>
    );
  },
};
