import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { ConfirmDialog } from '../ConfirmDialog';

const meta = {
  title: 'Components/ConfirmDialog',
  component: ConfirmDialog,
  parameters: {
    docs: {
      description: {
        component:
          'Asks before a destructive action, such as deleting a schedule, importing a backup over your data, or ' +
          'erasing everything. The confirm button is styled as dangerous, and **Cancel** gets focus so an ' +
          'accidental Enter does nothing harmful. Confirming calls `onConfirm` and then closes. Built on **Modal**.',
      },
    },
  },
  args: {
    open: false,
    title: 'Delete schedule?',
    message: '“8:00 AM Office” and its steps will be deleted.',
    confirmLabel: 'Delete',
    onConfirm: fn(),
    onClose: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <>
        <button type="button" className="btn btn--danger" onClick={() => updateArgs({ open: true })}>
          {args.confirmLabel}…
        </button>
        <ConfirmDialog
          {...args}
          onClose={() => {
            args.onClose();
            updateArgs({ open: false });
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DeleteSchedule: Story = {};

export const ReplaceData: Story = {
  args: {
    title: 'Replace your data?',
    message: 'Your current schedules and settings will be replaced with the backup (4 schedules).',
    confirmLabel: 'Replace',
  },
};
