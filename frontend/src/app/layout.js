import './globals.css';
import MantineAppShell from '../components/MantineAppShell'; // Import the new wrapper component

export const metadata = {
  title: 'Product Inventory & Sales Management',
  description: 'Manage CCTV and any product inventory, sale status, customer name, remarks, and print reports',
  icons: {icon: {url: '/favicon-product-hub.svg', type: 'image/svg+xml'}},
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head></head>
      <body suppressHydrationWarning>
        <MantineAppShell> {/* Use the new wrapper component */}
          {children}
        </MantineAppShell>
      </body>
    </html>
  );
}
