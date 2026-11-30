import type { Meta, StoryObj } from '@storybook/react-vite';
import { ICON_NAMES, Icon } from '../icons';

const meta = {
  title: 'Components/Icon',
  component: Icon,
  parameters: {
    docs: {
      description: {
        component:
          'Material Symbols Rounded icons, embedded as SVG paths so they render offline on first paint. ' +
          'An icon is decorative (`aria-hidden`), sized to the current font size (`1em`) and coloured with ' +
          '`currentColor`, so set `font-size` and `color` on it or its parent. To add one, copy its path from ' +
          'Google Fonts into `PATHS` in `icons.tsx`.',
      },
    },
  },
  argTypes: {
    name: { control: 'select', options: ICON_NAMES },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: 'alarm_add' },
  render: (args) => (
    <span style={{ fontSize: 48, color: 'var(--accent-color)' }}>
      <Icon {...args} />
    </span>
  ),
};

/** Every icon available to the app. */
export const Gallery: Story = {
  args: { name: 'add' },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(8rem, 1fr))',
        gap: 16,
        width: 'min(40rem, 90vw)',
        color: 'var(--text-primary)',
      }}
    >
      {ICON_NAMES.map((name) => (
        <figure key={name} style={{ display: 'grid', justifyItems: 'center', gap: 8, margin: 0 }}>
          <Icon name={name} style={{ fontSize: 32 }} />
          <figcaption style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{name}</figcaption>
        </figure>
      ))}
    </div>
  ),
};
