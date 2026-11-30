import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logo } from '../Logo';

const meta = {
  title: 'Components/Logo',
  component: Logo,
  parameters: {
    docs: {
      description: {
        component:
          'The OnTime mark: a clock face forming the **O**, with hands at 10 and 2 that double as a check mark. ' +
          'It is inlined (not an `<img>`) so its colours follow the active palette and light/dark mode through the ' +
          '`--logo-*` tokens. Switch **Theme** and **Palette** in the toolbar to see it adapt.',
      },
    },
  },
  argTypes: {
    size: { control: { type: 'range', min: 16, max: 256, step: 4 }, description: 'Width and height in px.' },
  },
} satisfies Meta<typeof Logo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The size used in the app header. */
export const Default: Story = { args: { size: 28 } };

export const Large: Story = { args: { size: 128 } };

/** The mark stays legible from favicon size up. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'end', gap: 16 }}>
      {[16, 24, 32, 48, 64, 96].map((size) => (
        <Logo key={size} size={size} />
      ))}
    </div>
  ),
};
