// Palette slots are always paper, ink, accent, second accent, shade, pen.
// Ink and pen are the text colours. Accents are used on frames and objects.
function world(palette, hand, motif, motion, options = {}) {
  const [paper, ink, accent, secondAccent, shade, pen] = palette
  const {
    display = 'DM Serif Text',
    body = 'DM Sans',
    fallback = 'Caveat',
    material = 'cardstock',
  } = options

  return {
    palette: { paper, ink, accent, 'accent-2': secondAccent, shade, pen },
    fonts: { display, hand, body, fallback },
    motif,
    motion,
    material,
  }
}

const pocket = world(
  ['#f2dfc4', '#382424', '#a13d5f', '#ba8a4f', '#cab197', '#72344b'],
  'Caveat',
  'ticket',
  'stamp',
  { material: 'kraft' },
)

// The chapter IDs match the book registry. Pocket and credits share a stock.
export const spreadWorlds = {
  contents: world(
    ['#fff1e4', '#391d30', '#9e3d68', '#8973a0', '#e9bfd1', '#812a52'],
    'Caveat',
    'tape',
    'settle',
  ),
  plastics: world(
    ['#f8d5df', '#44273a', '#af4070', '#cbb9e8', '#d89db9', '#78294f'],
    'Caveat',
    'tiara',
    'sheen',
    { display: 'Archivo Black', material: 'glossy' },
  ),
  'art-freaks': world(
    ['#25212d', '#f9edec', '#e49edd', '#aaec80', '#51425e', '#f4b3e4'],
    'Permanent Marker',
    'safety-pin',
    'rip',
    { body: 'Courier Prime', material: 'copy' },
  ),
  faculty: world(
    ['#e8dbbc', '#243f37', '#935834', '#bda54b', '#a8cbb0', '#672f34'],
    'Permanent Marker',
    'pencil',
    'write',
    { display: 'Spectral', body: 'IBM Plex Mono', material: 'lined' },
  ),
  'george-house': world(
    ['#f6e4c7', '#533e42', '#ad5968', '#b0ceb6', '#dcb4ad', '#833850'],
    'Oooh Baby',
    'heart',
    'slide',
    { display: 'Young Serif', material: 'lined' },
  ),
  aaron: world(
    ['#e8e3d7', '#243e52', '#b85c3e', '#739bb1', '#d8b8a0', '#2d526c'],
    'Caveat',
    'pencil',
    'write',
    { display: 'Barlow Condensed', material: 'graph' },
  ),
  'the-guys': world(
    ['#152a4e', '#f7ecd3', '#b9ea51', '#ffad70', '#466084', '#d5eca1'],
    'Permanent Marker',
    'pencil',
    'flip',
    { display: 'Archivo Black', material: 'copy' },
  ),
  friendship: world(
    ['#f7e2df', '#3d2131', '#ab3b63', '#9b7aaf', '#deb6c6', '#7c3056'],
    'Caveat',
    'heart',
    'settle',
    { material: 'graph' },
  ),
  'lunch-table': world(
    ['#f3ead5', '#27443f', '#34776a', '#bc804a', '#c4ccb8', '#853f3b'],
    'Caveat',
    'milk-carton',
    'slide',
    { display: 'Barlow Condensed' },
  ),
  halloween: world(
    ['#281d32', '#fff0dd', '#e6a36c', '#ae8bd4', '#66516e', '#ffd29b'],
    'Permanent Marker',
    'candle',
    'wipe',
  ),
  'passing-notes': world(
    ['#fce2ec', '#45253c', '#ad4074', '#aa8bbc', '#e7acc8', '#882d61'],
    'Caveat',
    'heart',
    'sheen',
    { material: 'glossy' },
  ),
  rulebook: world(
    ['#f9e6ed', '#48283e', '#a23a67', '#a98342', '#e0b3c7', '#782d51'],
    'Permanent Marker',
    'tape',
    'stamp',
    { material: 'lined' },
  ),
  forecast: world(
    ['#e1eef4', '#283a52', '#527ea4', '#a76b8b', '#b6cfe0', '#633653'],
    'Caveat',
    'cloud',
    'wipe',
  ),
  'winter-show': world(
    ['#342437', '#fff3e7', '#df8891', '#b5c6e0', '#73536b', '#f8c7d5'],
    'Oooh Baby',
    'star',
    'curtain',
  ),
  'spring-fling': world(
    ['#27233f', '#fff2d8', '#e4b96b', '#e4a7c5', '#68517f', '#f8cf9b'],
    'Oooh Baby',
    'disco-ball',
    'curtain',
  ),
  'film-reel': world(
    ['#2c2130', '#fff1df', '#dcad68', '#d393b4', '#6c5267', '#f6cfa2'],
    'Caveat',
    'film',
    'slide',
  ),
  'back-pocket': pocket,
  'end-credits': pocket,
}

export const profileWorlds = {
  'regina-george': world(
    ['#fae0ea', '#3f1d33', '#b83b74', '#bf974c', '#e9b8d0', '#852652'],
    'Great Vibes',
    'lip-gloss',
    'sheen',
    { fallback: 'Oooh Baby', material: 'glossy' },
  ),
  'cady-heron': world(
    ['#edf0e7', '#26354c', '#496d9a', '#b94d79', '#bbc8df', '#355888'],
    'Patrick Hand',
    'pencil',
    'write',
    { material: 'graph' },
  ),
  'gretchen-wieners': world(
    ['#f5e7f8', '#46314c', '#a3437e', '#9cbcae', '#d6b5df', '#793961'],
    'Gaegu',
    'charm',
    'settle',
    { material: 'lined' },
  ),
  'karen-smith': world(
    ['#e5eff9', '#2d3856', '#678fbb', '#c9789c', '#c3d2e8', '#643e72'],
    'Mali',
    'cloud',
    'wipe',
  ),
  'janis-ian': world(
    ['#26222d', '#f6eced', '#d3ed8c', '#9f77bb', '#57425e', '#efb8e7'],
    'Permanent Marker',
    'safety-pin',
    'rip',
    { material: 'copy' },
  ),
  'damian-leigh': world(
    ['#571f32', '#fff0cd', '#dcaa58', '#df8b9c', '#853f4f', '#ffce8b'],
    'Kaushan Script',
    'star',
    'curtain',
    { fallback: 'Oooh Baby' },
  ),
  'aaron-samuels': world(
    ['#f5e9d6', '#2f4055', '#507791', '#c67f54', '#dac4ad', '#3d5877'],
    'Gochi Hand',
    'pencil',
    'write',
    { material: 'graph' },
  ),
  'sharon-norbury': world(
    ['#263b34', '#f8f0d9', '#db9292', '#d1ac7d', '#496153', '#efd4ba'],
    'Handlee',
    'chalk',
    'write',
  ),
  'ron-duvall': world(
    ['#f2e7cd', '#26384e', '#9b5d45', '#d2a74d', '#d8c5a4', '#374e66'],
    'Special Elite',
    'stamp',
    'stamp',
    { fallback: 'Courier Prime', material: 'kraft' },
  ),
  'kylie-george': world(
    ['#f8ead0', '#553046', '#cf7d9d', '#8caac7', '#e5bfd5', '#84385e'],
    'Gloria Hallelujah',
    'butterfly',
    'write',
  ),
  'june-george': world(
    ['#fff0d3', '#523b3a', '#c57767', '#a4c6ae', '#e6c6aa', '#813e46'],
    'Satisfy',
    'heart',
    'slide',
    { fallback: 'Oooh Baby', material: 'lined' },
  ),
  jason: world(
    ['#ede1cc', '#34352b', '#8b7236', '#627561', '#cec3ad', '#584727'],
    'Covered By Your Grace',
    'tape',
    'settle',
    { material: 'copy' },
  ),
  'kevin-gnapoor': world(
    ['#182e50', '#fff3d8', '#bddd6a', '#f4a45f', '#466b96', '#d6ec8c'],
    'Nothing You Could Do',
    'pencil',
    'flip',
    { material: 'graph' },
  ),
}

// A World publishes tokens. Existing spreads adopt the new materials incrementally.
export function worldProperties({ palette, fonts }) {
  return {
    ...Object.fromEntries(
      Object.entries(palette).map(([name, color]) => ['--' + name, color]),
    ),
    '--world-display': `"${fonts.display}", Georgia, serif`,
    '--world-hand': `"${fonts.hand}", "${fonts.fallback}", cursive`,
    '--world-body': `"${fonts.body}", system-ui, sans-serif`,
  }
}
