import './globals.css';

export const metadata = {
  title: 'Hemi Onramp',
  description: 'Fiat → Hemi PoC',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}