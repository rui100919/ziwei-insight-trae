import type { Metadata } from 'next';

/** 分享页内容属于个人结论，不进索引。 */
export const metadata: Metadata = {
  title: 'Synastry Share · Zi Wei Insight',
  robots: { index: false, follow: false },
};

export default function ShareLayout({ children }: { children: React.ReactNode }) {
  return children;
}