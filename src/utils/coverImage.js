export const coverSizes = '(max-width:690px) min(85vw, 54svh), min(85vw, 57svh, 590px)'
export const coverSrc = '/media/cover/cover-500.webp'
export const coverSet = [320, 480, 500, 550, 640, 768, 900]
  .map((width) => `/media/cover/cover-${width}.webp ${width}w`)
  .join(', ')

