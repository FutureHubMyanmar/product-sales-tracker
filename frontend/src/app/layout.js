import './globals.css';
import { ColorSchemeScript } from '@mantine/core'; // Only ColorSchemeScript remains here
import MantineAppShell from '../components/MantineAppShell'; // Import the new wrapper component

export const metadata = {
  title: 'Product Inventory & Sales Management',
  description: 'Manage CCTV and any product inventory, sale status, customer name, remarks, and print reports',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineAppShell> {/* Use the new wrapper component */}
          {children}
        </MantineAppShell>
      </body>
    </html>
  );
}