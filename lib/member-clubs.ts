import type { Sponsor } from './events';

type MemberClub = Sponsor & {
  id: string;
  school?: string;
  website?: string;
  instagram?: string;
  displayOrder: number;
  isActive: boolean;
};

type MemberClubYear = {
  schools: readonly string[];
  clubs: readonly MemberClub[];
};

export const contactCommunityYear = 2026;

// The original Club component lists participating schools collectively.
// Add a club's school or URL once that relationship is confirmed.
export const memberClubYears: Partial<Record<number, MemberClubYear>> = {
  2026: {
    schools: [
      '한국디지털미디어고등학교',
      '선린인터넷고등학교',
      '미림마이스터고등학교',
      '단국대학교부속소프트웨어고등학교',
      '웨이메이커스쿨',
    ],
    clubs: [
      { id: 'luna', name: 'LUNA', logo: '/club-logo/LUNA.svg', displayOrder: 1, height: 78, isActive: true },
      { id: 'monad', name: 'monad', logo: '/club-logo/monad.png', displayOrder: 2, height: 78, isActive: true },
      { id: 'miven', name: 'miven', logo: '/club-logo/miven.png', displayOrder: 3, height: 78, isActive: true },
      { id: 'tapey', name: 'tapey', logo: '/club-logo/tapey.svg', displayOrder: 4, height: 78, isActive: true },
      { id: 'bfd', name: 'BFD', logo: '/club-logo/BFD.svg', displayOrder: 5, height: 56, isActive: true },
      { id: 'noid', name: 'noid', logo: '/club-logo/noid.png', displayOrder: 6, height: 78, isActive: true },
      { id: 'picaso', name: 'picaso', logo: '/club-logo/picaso.png', displayOrder: 7, height: 78, isActive: true },
      { id: 'mad', name: 'mad', logo: '/club-logo/mad.png', displayOrder: 8, height: 78, isActive: true },
      { id: 'just', name: 'just', logo: '/club-logo/just.png', displayOrder: 9, height: 78, isActive: true },
      { id: 'mrmr', name: 'mrmr', logo: '/club-logo/mrmr.svg', displayOrder: 10, height: 78, isActive: true },
      { id: 'oneflap', name: 'oneflap', logo: '/club-logo/oneflap.png', displayOrder: 11, height: 78, isActive: true },
      { id: 'bread', name: 'bread', logo: '/club-logo/bread.png', displayOrder: 12, height: 78, isActive: true },
      { id: 'www', name: 'www', logo: '/club-logo/www.png', displayOrder: 13, height: 78, isActive: true },
    ],
  },
};
