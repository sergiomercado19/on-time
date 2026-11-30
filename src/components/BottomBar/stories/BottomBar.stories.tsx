import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { BottomBar } from '../BottomBar';

const meta = {
  title: 'Components/BottomBar',
  component: BottomBar,
  parameters: {
    docs: {
      description: {
        component:
          'The primary action pinned to the bottom of the screen, under the target fields. **Add Step** appends a ' +
          'new activity (using the default duration from Settings) to the end of the schedule and focuses its name.',
      },
    },
  },
  args: { onAddStep: fn() },
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BottomBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click the button and watch the `onAddStep` call in the Actions panel. */
export const Default: Story = {};
