export type GroupPhoto = {
  src: `/images/about/${string}.webp`;
  label: string;
  alt: string;
  placeholderColor: string;
  objectPosition: string;
};

export const groupPhotos = [
  {
    src: '/images/about/optimized/group-01.webp',
    label: 'Group Photo 01',
    alt: 'Link 단체 사진 1',
    placeholderColor: '#182235',
    objectPosition: 'center',
  },
  {
    src: '/images/about/optimized/group-02.webp',
    label: 'Group Photo 02',
    alt: 'Link 단체 사진 2',
    placeholderColor: '#202339',
    objectPosition: 'center',
  },
  {
    src: '/images/about/optimized/group-03.webp',
    label: 'Group Photo 03',
    alt: 'Link 단체 사진 3',
    placeholderColor: '#192637',
    objectPosition: 'center',
  },
  {
    src: '/images/about/optimized/group-04.webp',
    label: 'Group Photo 04',
    alt: 'Link 단체 사진 4',
    placeholderColor: '#22263a',
    objectPosition: 'center',
  },
  {
    src: '/images/about/optimized/group-05.webp',
    label: 'Group Photo 05',
    alt: 'Link 단체 사진 5',
    placeholderColor: '#182235',
    objectPosition: 'center',
  },
  {
    src: '/images/about/optimized/group-06.webp',
    label: 'Group Photo 06',
    alt: 'Link 단체 사진 6',
    placeholderColor: '#202339',
    objectPosition: 'center',
  },
] satisfies readonly GroupPhoto[];
