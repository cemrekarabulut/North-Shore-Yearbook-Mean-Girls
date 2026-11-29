const codes = {
  clear: [0, 1],
  'partly cloudy': [2],
  cloudy: [3],
  fog: [45, 48],
  drizzle: [51, 53, 55, 56, 57],
  rain: [61, 63, 65, 66, 67, 80, 81, 82],
  snow: [71, 73, 75, 77, 85, 86],
  thunder: [95, 96, 99],
}
export function weatherCodeToScene(code) {
  return (
    Object.keys(codes).find((type) => codes[type].includes(code)) || 'neutral'
  )
}
export function temperature(celsius, unit) {
  return Math.round(unit === 'F' ? (celsius * 9) / 5 + 32 : celsius)
}
export const voices = {
  clear: [
    'The sky remembered its blue today.',
    'No clouds on the guest list.',
    'My shadow made it to school early.',
  ],
  'partly cloudy': [
    'The sun is taking little breaks.',
    'Look up between cloud changes.',
    'Someone left patches of blue showing.',
  ],
  cloudy: [
    'The sky brought its softest blanket.',
    'Clouds have taken every seat.',
    'Maybe the sun is backstage.',
  ],
  fog: [
    'The horizon erased its pencil marks.',
    'Even the trees look a little shy.',
    'Today has very soft edges.',
  ],
  drizzle: [
    'The rain is writing in tiny dots.',
    'Little drops count too.',
    'My umbrella is doing a light rehearsal.',
  ],
  rain: [
    'The windows are taking notes in water.',
    'Puddles are mirrors with a dress code.',
    'My umbrella gets a speaking part.',
  ],
  snow: [
    'The clouds cut out tiny paper stars.',
    'Each flake picked its own landing spot.',
    'The sidewalk is collecting confetti.',
  ],
  thunder: [
    'The sky turned up the speakers.',
    'I can hear the clouds from here.',
    'The forecast brought its own drum kit.',
  ],
  neutral: [
    'The sky hasn’t sent its notes yet.',
    'Leaving this corner open for the weather.',
    'My pencil is ready for the next update.',
  ],
}
export function outfit(scene, c) {
  if (scene === 'snow' || c < 8)
    return [
      'Track pants',
      'Pick a layer with room for something warm underneath.',
    ]
  if (['rain', 'drizzle', 'thunder'].includes(scene))
    return ['Jeans', 'A simple base leaves room for a rain jacket.']
  if (c >= 26) return ['Tank top', 'A light layer suits a warm afternoon.']
  if (scene === 'fog')
    return ['Pink top', 'A bright color stands out on a muted morning.']
  return ['Plain outfit', 'Keep it simple for a day between classes.']
}

// ---------------------------------------------------------------------------
// TV yayını için ek mantık (V19). Yukarıdaki outfit() eski metin önerisidir ve
// Rulebook testleri onu kullanır; yeni parça-kimliği önerisi aşağıdadır.
// ---------------------------------------------------------------------------
export const WIND_FAST = 30 // km/h: bundan sonrası "rüzgârlı" sahne

// Hangi katmanların çizileceğini TEK yerde karar veririz; canvas ve CSS bunu okur.
export function skyLayers(scene, isDay = true, wind = 0) {
  const overcast = ['cloudy', 'drizzle', 'rain', 'thunder', 'snow', 'fog'].includes(scene)
  return {
    sun: isDay && ['clear', 'partly cloudy'].includes(scene),
    moon: !isDay && !overcast,
    stars: !isDay && !overcast,
    clouds: { clear: 0, 'partly cloudy': 2, cloudy: 3, fog: 1, drizzle: 3, rain: 3, snow: 2, thunder: 3, neutral: 1 }[scene] ?? 1,
    precip: { drizzle: 'drizzle', rain: 'rain', thunder: 'rain', snow: 'snow' }[scene] || null,
    fog: scene === 'fog',
    flash: scene === 'thunder',
    dark: ['drizzle', 'rain', 'thunder'].includes(scene),
    windy: wind >= WIND_FAST,
  }
}

// Parçacık sayısı: Lite modda yarıya iner.
export function particleCount(kind, lite = false) {
  const base = { rain: 80, drizzle: 40, snow: 70, stars: 40 }[kind] || 0
  return lite ? Math.round(base / 2) : base
}

// Geliştirme modunda ?demoWeather=rain&demoNight=1&demoWind=40 ile her sahneyi dener.
const demoCodes = { clear: 0, 'partly cloudy': 2, cloudy: 3, fog: 45, drizzle: 51, rain: 63, snow: 73, thunder: 95 }
export function demoOverride(params) {
  const scene = params.get('demoWeather')
  const wind = Number(params.get('demoWind'))
  if (!(scene in demoCodes) && !params.has('demoNight') && !wind) return null
  const out = {}
  if (scene in demoCodes) out.weather_code = demoCodes[scene]
  if (params.has('demoNight')) out.is_day = params.get('demoNight') === '1' ? 0 : 1
  if (wind) out.wind_speed_10m = wind
  return out
}
