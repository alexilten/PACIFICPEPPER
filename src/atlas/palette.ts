/** The printed palette. Few inks, all a little dusty. The seven sauces are the only bright notes. */
export const ink = '#2C2D29';
export const paper = '#FBF7EC';
export const tone = {
  land: '#EFE3D3', sea: '#B4CCCA', deep: '#ABC5C3', foam: '#D5E3DD', seaLine: '#7FA3A3',
  sage: '#94A286', sageDark: '#6F8068', clay: '#C58A6C', ochre: '#D9B66C', sky: '#A6BFC0', hillShade: '#C3A07C',
  road: '#C99A5B', highway: '#B47C48',
};
/** Each range is two flat inks: the lit face and the side turned away. */
export const ranges = {
  coast: ['#A3AE92', '#7D8C73'], valley: ['#DDBF86', '#C6A266'], back: ['#92A6A3', '#6F8885'], far: ['#B9C4BB', '#9DADA5'],
  dusk: ['#CFA596', '#B08072'], island: ['#D3BE92', '#B39F74'],
} as const;
