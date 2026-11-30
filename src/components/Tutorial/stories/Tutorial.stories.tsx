import type { Meta, StoryObj } from '@storybook/react-vite';
import App from '../../../App';
import { setCookie } from '../../../utils/cookies';
import { Tutorial } from '../Tutorial';

// The tour only runs when this cookie is missing (see Tutorial.tsx), so clear it before each story.
const resetTour = () => setCookie('ontime_tutorial_seen', '', 0);

const meta = {
  title: 'Components/Tutorial',
  component: Tutorial,
  loaders: [resetTour],
  parameters: {
    layout: 'fullscreen',
    // A full-screen modal, so docs show each story in its own frame.
    docs: {
      story: { inline: false, iframeHeight: 640 },
      description: {
        component:
          'A first-run tour of the app. It runs once per browser: a cookie is written as soon as it starts, so ' +
          'reloading mid-tour won’t repeat it. Each step spotlights one part of the UI (found by its ' +
          '`data-tour` attribute) and places its card beside it; on narrow screens the card spans the screen ' +
          'and docks away from the highlight. Steps whose target isn’t on screen are shown centred. **Esc** or ' +
          'the back gesture skips the tour, and each message makes sense on its own for screen reader users.\n\n' +
          'These stories clear the cookie first, so the tour starts every time.',
      },
    },
  },
} satisfies Meta<typeof Tutorial>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The real thing: the whole app with the tour over it. Data is saved in this browser, like the app. */
export const OverTheApp: Story = {
  render: () => <App />,
};

/** With nothing to spotlight, every step is shown centred. */
export const Standalone: Story = {};
