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

export const contactCommunityYear = 2025;

// The original Club component lists participating schools collectively.
// Add a club's school or URL once that relationship is confirmed.
export const memberClubYears: Partial<Record<number, MemberClubYear>> = {
  2025: {
    schools: [
      '한국디지털미디어고등학교',
      '부산소프트웨어마이스터고등학교',
      '선린인터넷고등학교',
      '미림마이스터고등학교',
      '경북소프트웨어마이스터고등학교',
      '단국대학교부속소프트웨어고등학교',
    ],
    clubs: [
      { id: 'luna', name: 'LUNA', logo: '/club-logo/LUNA.svg', displayOrder: 1, height: 78, isActive: true },
      { id: 'mrmr', name: 'mrmr', logo: '/club-logo/mrmr.svg', displayOrder: 2, height: 78, isActive: true },
      { id: 'just', name: 'just', logo: '/club-logo/just.png', displayOrder: 3, height: 78, isActive: true },
      { id: 'miven', name: 'miven', logo: '/club-logo/miven.png', displayOrder: 4, height: 78, isActive: true },
      { id: 'tapey', name: 'tapey', logo: '/club-logo/tapey.svg', displayOrder: 5, height: 78, isActive: true },
      { id: 'devcoop', name: 'devcoop', logo: '/club-logo/devcoop.svg', displayOrder: 6, height: 42, isActive: true },
      { id: 'absolute', name: 'absolute', logo: '/club-logo/absolute.svg', displayOrder: 7, height: 78, isActive: true },
      { id: 'bfd', name: 'BFD', logo: '/club-logo/BFD.svg', displayOrder: 8, height: 56, isActive: true },
      { id: 'cpu', name: 'cpu', logo: '/club-logo/cpu.png', displayOrder: 9, height: 78, isActive: true },
      { id: 'noid', name: 'noid', logo: '/club-logo/noid.png', displayOrder: 10, height: 78, isActive: true },
    ],
  },
};
