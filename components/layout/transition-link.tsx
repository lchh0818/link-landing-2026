'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { usePageTransition } from './page-transition';

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & { href: string };

export function TransitionLink({ href, ...props }: Props) {
  const { navigate } = usePageTransition();

  return (
    <Link {...props} href={href} onNavigate={(event) => {
      if (navigate(href)) event.preventDefault();
    }} />
  );
}
