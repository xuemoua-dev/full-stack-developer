/** Next.js remounts a template on navigation, which replays the page transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
