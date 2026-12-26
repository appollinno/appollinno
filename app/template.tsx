// Remounts on navigation, which replays the fade. CSS rather than
// framer-motion so the server-rendered page is visible without JavaScript.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
