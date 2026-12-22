import './globals.css';
export const metadata = { title: 'Rise — sprouts, ferments & bread' };
export default function RootLayout({ children }) {
  return (<html lang="en"><body><main>{children}</main></body></html>);
}
