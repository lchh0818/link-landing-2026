import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { PageTransition } from '@/components/layout/page-transition';
import { site } from '@/lib/site';
import { brandAssets } from '@/lib/brand-assets';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Link — 미래의 창업가를 연결하다', template: '%s | Link' },
  description: '미래의 창업가를 연결하다, Link. 올해의 행사와 지난 행사를 만나보세요.',
  icons: { icon: { url: brandAssets.mark, type: 'image/svg+xml', sizes: 'any' } },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a className="skip-link" href="#main">본문 바로가기</a>
        <PageTransition header={<Header />} footer={<Footer />}>{children}</PageTransition>
      </body>
    </html>
  );
}
