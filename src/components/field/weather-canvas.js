// TV ekranındaki hava efektlerinin çizimi. Saf JS: React'e bağlı değil, bu yüzden
// node ile test edilebilir. Parçacıklar düz nesnelerdir ve React state'ine yazılmaz.
import { particleCount } from '../../data/forecast.js'

const rand = (a, b) => a + Math.random() * (b - a)

// Tüm parçacıkları verilen katman bilgisine göre bir kez üretir.
// Başlangıçta rastgele dağıtırız ki hareketsiz tek karede de sahne dolu görünsün.
export function createField(layers, w, h, lite = false) {
  const kind = layers.precip
  const count = particleCount(kind, lite)
  const field = { t: 0, drops: [], flakes: [], stars: [], rings: [], bands: [] }
  if (kind === 'rain' || kind === 'drizzle') {
    for (let i = 0; i < count; i++) {
      // near: kalın/hızlı/uzun, far: ince/soluk/yavaş (iki derinlik)
      const near = i % 2 === 0
      field.drops.push({
        x: rand(0, w), y: rand(0, h), near,
        len: h * (kind === 'drizzle' ? 0.035 : near ? 0.09 : 0.05),
        speed: h * (kind === 'drizzle' ? 0.55 : near ? 1.8 : 1.1),
      })
    }
  }
  if (kind === 'snow') {
    for (let i = 0; i < count; i++) {
      const depth = i % 3 // 0 uzak, 1 orta, 2 yakın
      field.flakes.push({
        x: rand(0, w), y: rand(0, h), depth,
        r: [1.2, 2.2, 3.6][depth],
        speed: h * [0.06, 0.1, 0.16][depth],
        sway: rand(4, 14), phase: rand(0, 6.28), freq: rand(0.6, 1.4),
      })
    }
  }
  if (layers.stars) {
    for (let i = 0; i < particleCount('stars', lite); i++)
      field.stars.push({ x: rand(0, w), y: rand(0, h * 0.6), r: rand(0.6, 1.6), phase: rand(0, 6.28) })
  }
  if (layers.fog) {
    for (let i = 0; i < 4; i++)
      field.bands.push({ x: rand(0, w), y: h * (0.2 + i * 0.2), speed: rand(6, 16) * (i % 2 ? -1 : 1), phase: rand(0, 6.28) })
  }
  return field
}

// dt saniye. windy: bulutlar/yağış hızlanır ve daha eğik düşer.
export function stepField(field, dt, w, h, windy = false) {
  field.t += dt
  const boost = windy ? 2.2 : 1
  const slant = windy ? 0.5 : 0.22 // yağmur eğimi (yatay/dikey oran)
  for (const d of field.drops) {
    d.y += d.speed * dt
    d.x += d.speed * slant * dt
    if (d.y > h) {
      // Yakındaki damla yere çarpınca küçük sıçrama halkası bırakır (en çok 12 halka).
      if (d.near && field.rings.length < 12) field.rings.push({ x: d.x, y: h * 0.95, r: 0, life: 0 })
      d.y = -d.len
      d.x = rand(-h * slant, w)
    }
    if (d.x > w + 20) d.x -= w + 40
  }
  for (const f of field.flakes) {
    f.y += f.speed * dt * (windy ? 1.3 : 1)
    f.x += (Math.sin(field.t * f.freq + f.phase) * f.sway * dt) + (windy ? 40 * dt * (f.depth + 1) : 0)
    if (f.y > h + 5) { f.y = -5; f.x = rand(0, w) }
    if (f.x > w + 5) f.x = -5
  }
  for (const b of field.bands) {
    b.x += b.speed * dt * boost
    if (b.x > w) b.x -= w * 1.5
    if (b.x < -w * 0.5) b.x += w * 1.5
  }
  for (const r of field.rings) { r.life += dt; r.r = r.life * 40 }
  field.rings = field.rings.filter((r) => r.life < 0.4)
}

export function drawField(ctx, field, layers, w, h) {
  ctx.clearRect(0, 0, w, h)
  if (layers.sun) drawSun(ctx, field.t, w, h)
  if (layers.fog) drawFog(ctx, field, w, h)
  if (layers.stars) drawStars(ctx, field)
  if (layers.moon) drawMoon(ctx, w, h)
  drawRain(ctx, field)
  drawSnow(ctx, field)
}

// Köşeden gelen yumuşak güneş: radyal parıltı + yavaş dönen ışın şeritleri.
function drawSun(ctx, t, w, h) {
  const cx = w * 0.12, cy = -h * 0.04
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.55)
  glow.addColorStop(0, 'rgba(255,244,190,.85)')
  glow.addColorStop(0.35, 'rgba(255,230,150,.3)')
  glow.addColorStop(1, 'rgba(255,230,150,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(t * 0.05)
  const rays = 9
  for (let i = 0; i < rays; i++) {
    ctx.rotate((Math.PI * 2) / rays)
    const g = ctx.createLinearGradient(0, 0, w * 0.9, 0)
    g.addColorStop(0, 'rgba(255,246,200,.28)')
    g.addColorStop(1, 'rgba(255,246,200,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(w * 0.9, -w * 0.05)
    ctx.lineTo(w * 0.9, w * 0.05)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

function drawStars(ctx, field) {
  for (const s of field.stars) {
    // çok yavaş parıldama: alfa 0.35-1 arası
    ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(field.t * 0.5 + s.phase))
    ctx.fillStyle = '#fff8dc'
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.r, 0, 6.283)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

// Ay: açık daire + gece gökyüzü renginde kaydırılmış daire = hilal.
function drawMoon(ctx, w, h) {
  const x = w * 0.82, y = h * 0.2, r = Math.min(w, h) * 0.07
  ctx.fillStyle = '#fff4cf'
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill()
  ctx.fillStyle = 'rgba(30,38,90,.95)'
  ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.9, 0, 6.283); ctx.fill()
}

function drawFog(ctx, field, w, h) {
  for (const b of field.bands) {
    const drift = Math.sin(field.t * 0.2 + b.phase) * 12
    const g = ctx.createRadialGradient(b.x, b.y + drift, 0, b.x, b.y + drift, w * 0.6)
    g.addColorStop(0, 'rgba(235,235,245,.38)')
    g.addColorStop(1, 'rgba(235,235,245,0)')
    ctx.fillStyle = g
    ctx.save()
    ctx.translate(0, b.y + drift)
    ctx.scale(1, h * 0.16 / (w * 0.6))
    ctx.translate(0, -(b.y + drift))
    ctx.fillRect(b.x - w * 0.6, b.y + drift - w * 0.6, w * 1.2, w * 1.2)
    ctx.restore()
  }
}

function drawRain(ctx, field) {
  ctx.lineCap = 'round'
  for (const d of field.drops) {
    ctx.strokeStyle = d.near ? 'rgba(220,235,255,.75)' : 'rgba(220,235,255,.35)'
    ctx.lineWidth = d.near ? 1.6 : 0.9
    ctx.beginPath()
    ctx.moveTo(d.x, d.y)
    ctx.lineTo(d.x - d.len * 0.25, d.y - d.len)
    ctx.stroke()
  }
  ctx.lineWidth = 1
  for (const r of field.rings) {
    ctx.strokeStyle = `rgba(220,235,255,${0.5 * (1 - r.life / 0.4)})`
    ctx.beginPath()
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.35, 0, 0, 6.283)
    ctx.stroke()
  }
}

function drawSnow(ctx, field) {
  for (const f of field.flakes) {
    ctx.globalAlpha = [0.45, 0.7, 0.95][f.depth]
    ctx.fillStyle = '#fff'
    // yakın taneler bulanık görünsün diye gölge kullanırız
    ctx.shadowColor = '#fff'
    ctx.shadowBlur = f.depth === 2 ? 5 : 0
    ctx.beginPath()
    ctx.arc(f.x, f.y, f.r, 0, 6.283)
    ctx.fill()
  }
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
}
