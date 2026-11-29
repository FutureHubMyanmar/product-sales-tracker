import './globals.css';

export const metadata = {
  title: 'Product Inventory & Sales Management',
  description: 'Manage CCTV and any product inventory, sale status, customer name, remarks, and print reports',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
