import type { Decorator, Preview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import '../src/styles/variables.css';
import '../src/styles/global.css';
import './preview.css';

// Mirror how the app pins its appearance: <meta name="color-scheme"> for the theme (variables.css keys off it,
// including in the built CSS, where light-dark() is compiled to variables) and <html data-palette> for the palette.
const withAppearance: Decorator = (Story, context) => {
  const { theme, palette } = context.globals as { theme: string; palette: string };
  useLayoutEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'color-scheme';
      document.head.append(meta);
    }
    meta.content = theme === 'system' ? 'light dark' : theme;
    document.documentElement.dataset.palette = palette;
  }, [theme, palette]);
  return <Story />;
};

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [withAppearance],
  globalTypes: {
    theme: {
      description: 'Light or dark mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    palette: {
      description: 'Colour palette',
      toolbar: {
        title: 'Palette',
        icon: 'paintbrush',
        items: [
          { value: 'azure', title: 'Azure' },
          { value: 'rose', title: 'Rosé' },
          { value: 'noir', title: 'Noir' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'system', palette: 'azure' },
  parameters: {
    layout: 'centered',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
