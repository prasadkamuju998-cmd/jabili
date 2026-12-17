import './globals.css';

export const metadata = { title: 'Speak Better' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
