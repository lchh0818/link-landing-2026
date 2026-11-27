import { RouteReady } from '@/components/layout/route-ready';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';

export default function NotFound() {
  return (
    <section className="section-group" aria-labelledby="not-found-title">
      <RouteReady />
      <SectionHeading id="not-found-title" as="h1" eyebrow="404">페이지를 찾을 수 없습니다.</SectionHeading>
      <div><Button href="/">홈으로 돌아가기</Button></div>
    </section>
  );
}
