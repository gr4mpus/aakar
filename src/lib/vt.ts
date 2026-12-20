// Page-to-page morphs on desktop only; phones get a plain, instant navigation.
export const desktopVT = () =>
  typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;
