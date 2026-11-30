import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { Modal } from '../Modal';

const meta = {
  title: 'Components/Modal',
  component: Modal,
  parameters: {
    docs: {
      description: {
        component:
          'The base for every dialog, built on the native modal `<dialog>`, so the browser handles focus ' +
          'containment, **Esc**, the Android back gesture and returning focus. Tapping outside closes it too ' +
          '(with a fallback for Safari). Content only mounts while open, and the element marked `data-autofocus` ' +
          'gets focus. `center` is a card; `fullscreen` fills the screen, as Settings does.\n\n' +
          'Use the button to open it; it covers the page until closed.',
      },
    },
  },
  args: { open: false, labelledBy: 'demo-modal-title', variant: 'center', onClose: fn(), children: null },
  argTypes: {
    variant: { control: 'inline-radio', options: ['center', 'fullscreen'] },
    children: { control: false },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    const close = () => {
      args.onClose();
      updateArgs({ open: false });
    };
    return (
      <>
        <button type="button" className="btn btn--primary" onClick={() => updateArgs({ open: true })}>
          Open {args.variant} modal
        </button>
        <Modal {...args} onClose={close}>
          <div className="modal__body">
            <h1 id="demo-modal-title" className="modal__title">
              A modal dialog
            </h1>
            <p className="modal__text">Press Esc, tap outside, or use the button to close it.</p>
            <div className="modal__actions">
              <button type="button" className="btn btn--primary" onClick={close} data-autofocus>
                Close
              </button>
            </div>
          </div>
        </Modal>
      </>
    );
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Center: Story = {};

export const Fullscreen: Story = { args: { variant: 'fullscreen' } };
