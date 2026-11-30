'use client'; // This directive marks the component as a client component

import { MantineProvider, createTheme, AppShell } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import Sidebar from './Sidebar'; // Import the Sidebar component
import '@mantine/core/styles.css';

const theme = createTheme({
  colors: {
    'viber-purple': [
      '#eef0ff', '#dce0f5', '#b7bceb', '#9096e2', '#6e74da', '#575ed4', '#4a51d1', '#3c43bb', '#3139a8', '#242e95'
    ],
  },
  primaryColor: 'viber-purple',
});

export default function MantineAppShell({ children }) {
  const [opened, { toggle }] = useDisclosure(); // For responsive navbar if needed

  return (
    <MantineProvider theme={theme}>
      <AppShell
        navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
        padding="md"
      >
        <AppShell.Navbar style={{ backgroundColor: 'var(--mantine-color-viber-purple-7)' }}>
          <Sidebar />
        </AppShell.Navbar>
        <AppShell.Main>
          {children}
        </AppShell.Main>
      </AppShell>
    </MantineProvider>
  );
}