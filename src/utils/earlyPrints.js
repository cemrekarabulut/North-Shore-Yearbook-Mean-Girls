import { printSizes, heroSizes, lunchSizes } from './film.js'

// Only the first visible prints are hinted; the full gallery stays lazy.
const prints = {
  "plastics": [
    {
      "src": "/media/film/optimized/plastics/group/fca04f1ee5f3-1600.webp",
      "srcset": "/media/film/optimized/plastics/group/df94bce03866-192.webp 192w, /media/film/optimized/plastics/group/df94bce03866-256.webp 256w, /media/film/optimized/plastics/group/df94bce03866-320.webp 320w, /media/film/optimized/plastics/group/df94bce03866-400.webp 400w, /media/film/optimized/plastics/group/df94bce03866-480.webp 480w, /media/film/optimized/plastics/group/df94bce03866-640.webp 640w, /media/film/optimized/plastics/group/fca04f1ee5f3-800.webp 800w, /media/film/optimized/plastics/group/fca04f1ee5f3-1600.webp 1600w"
    }
  ],
  "art-freaks": [
    {
      "src": "/media/film/optimized/art-freaks/group/b65fe6aed092-1052.webp",
      "srcset": "/media/film/optimized/art-freaks/group/a6136c408013-192.webp 192w, /media/film/optimized/art-freaks/group/a6136c408013-256.webp 256w, /media/film/optimized/art-freaks/group/a6136c408013-320.webp 320w, /media/film/optimized/art-freaks/group/a6136c408013-400.webp 400w, /media/film/optimized/art-freaks/group/a6136c408013-480.webp 480w, /media/film/optimized/art-freaks/group/a6136c408013-640.webp 640w, /media/film/optimized/art-freaks/group/b65fe6aed092-800.webp 800w, /media/film/optimized/art-freaks/group/b65fe6aed092-1052.webp 1052w"
    }
  ],
  "faculty": [
    {
      "src": "/media/film/optimized/faculty/group/7d2aef8ed238-1280.webp",
      "srcset": "/media/film/optimized/faculty/group/a3d1c02a198c-192.webp 192w, /media/film/optimized/faculty/group/a3d1c02a198c-256.webp 256w, /media/film/optimized/faculty/group/a3d1c02a198c-320.webp 320w, /media/film/optimized/faculty/group/a3d1c02a198c-400.webp 400w, /media/film/optimized/faculty/group/a3d1c02a198c-480.webp 480w, /media/film/optimized/faculty/group/a3d1c02a198c-640.webp 640w, /media/film/optimized/faculty/group/7d2aef8ed238-800.webp 800w, /media/film/optimized/faculty/group/7d2aef8ed238-1280.webp 1280w"
    }
  ],
  "george-house": [
    {
      "src": "/media/film/optimized/george-house/group/215050a13bc5-1600.webp",
      "srcset": "/media/film/optimized/george-house/group/5f463942716b-192.webp 192w, /media/film/optimized/george-house/group/5f463942716b-256.webp 256w, /media/film/optimized/george-house/group/5f463942716b-320.webp 320w, /media/film/optimized/george-house/group/5f463942716b-400.webp 400w, /media/film/optimized/george-house/group/5f463942716b-480.webp 480w, /media/film/optimized/george-house/group/5f463942716b-640.webp 640w, /media/film/optimized/george-house/group/215050a13bc5-800.webp 800w, /media/film/optimized/george-house/group/215050a13bc5-1600.webp 1600w"
    }
  ],
  "aaron": [
    {
      "src": "/media/film/optimized/aaron/group/f98296ce6a8d-1600.webp",
      "srcset": "/media/film/optimized/aaron/group/a68434ad5124-192.webp 192w, /media/film/optimized/aaron/group/a68434ad5124-256.webp 256w, /media/film/optimized/aaron/group/a68434ad5124-320.webp 320w, /media/film/optimized/aaron/group/a68434ad5124-400.webp 400w, /media/film/optimized/aaron/group/a68434ad5124-480.webp 480w, /media/film/optimized/aaron/group/a68434ad5124-640.webp 640w, /media/film/optimized/aaron/group/f98296ce6a8d-800.webp 800w, /media/film/optimized/aaron/group/f98296ce6a8d-1600.webp 1600w"
    }
  ],
  "the-guys": [
    {
      "src": "/media/film/optimized/the-guys/group/a29546ffa347-1200.webp",
      "srcset": "/media/film/optimized/the-guys/group/30f80d122266-192.webp 192w, /media/film/optimized/the-guys/group/30f80d122266-256.webp 256w, /media/film/optimized/the-guys/group/30f80d122266-320.webp 320w, /media/film/optimized/the-guys/group/30f80d122266-400.webp 400w, /media/film/optimized/the-guys/group/30f80d122266-480.webp 480w, /media/film/optimized/the-guys/group/30f80d122266-640.webp 640w, /media/film/optimized/the-guys/group/a29546ffa347-800.webp 800w, /media/film/optimized/the-guys/group/a29546ffa347-1200.webp 1200w"
    }
  ],
  "winter-show:0": [
    {
      "src": "/media/film/optimized/winter/stage/8829685d7395-1600.webp",
      "srcset": "/media/film/optimized/winter/stage/76f9e3329a65-192.webp 192w, /media/film/optimized/winter/stage/76f9e3329a65-256.webp 256w, /media/film/optimized/winter/stage/76f9e3329a65-320.webp 320w, /media/film/optimized/winter/stage/76f9e3329a65-400.webp 400w, /media/film/optimized/winter/stage/76f9e3329a65-480.webp 480w, /media/film/optimized/winter/stage/76f9e3329a65-640.webp 640w, /media/film/optimized/winter/stage/8829685d7395-800.webp 800w, /media/film/optimized/winter/stage/8829685d7395-1600.webp 1600w"
    }
  ],
  "winter-show:1": [
    {
      "src": "/media/film/optimized/winter/costumes/fa85ce443949-1600.webp",
      "srcset": "/media/film/optimized/winter/costumes/6b162f626e25-192.webp 192w, /media/film/optimized/winter/costumes/6b162f626e25-256.webp 256w, /media/film/optimized/winter/costumes/6b162f626e25-320.webp 320w, /media/film/optimized/winter/costumes/6b162f626e25-400.webp 400w, /media/film/optimized/winter/costumes/6b162f626e25-480.webp 480w, /media/film/optimized/winter/costumes/6b162f626e25-640.webp 640w, /media/film/optimized/winter/costumes/fa85ce443949-800.webp 800w, /media/film/optimized/winter/costumes/fa85ce443949-1600.webp 1600w"
    },
    {
      "src": "/media/film/optimized/winter/audience/64b37e9d7cc7-1392.webp",
      "srcset": "/media/film/optimized/winter/audience/2d539e032b4e-192.webp 192w, /media/film/optimized/winter/audience/2d539e032b4e-256.webp 256w, /media/film/optimized/winter/audience/2d539e032b4e-320.webp 320w, /media/film/optimized/winter/audience/2d539e032b4e-400.webp 400w, /media/film/optimized/winter/audience/2d539e032b4e-480.webp 480w, /media/film/optimized/winter/audience/2d539e032b4e-640.webp 640w, /media/film/optimized/winter/audience/64b37e9d7cc7-800.webp 800w, /media/film/optimized/winter/audience/64b37e9d7cc7-1392.webp 1392w"
    }
  ],
  "halloween:0": [
    {
      "src": "/media/film/optimized/halloween/party-wide/32608928bb34-1600.webp",
      "srcset": "/media/film/optimized/halloween/party-wide/0b84aaa0f30c-192.webp 192w, /media/film/optimized/halloween/party-wide/0b84aaa0f30c-256.webp 256w, /media/film/optimized/halloween/party-wide/0b84aaa0f30c-320.webp 320w, /media/film/optimized/halloween/party-wide/0b84aaa0f30c-400.webp 400w, /media/film/optimized/halloween/party-wide/0b84aaa0f30c-480.webp 480w, /media/film/optimized/halloween/party-wide/0b84aaa0f30c-640.webp 640w, /media/film/optimized/halloween/party-wide/32608928bb34-800.webp 800w, /media/film/optimized/halloween/party-wide/32608928bb34-1600.webp 1600w"
    },
    {
      "src": "/media/film/optimized/halloween/regina/7e8e5679af07-1250.webp",
      "srcset": "/media/film/optimized/halloween/regina/2c57ab9acb01-192.webp 192w, /media/film/optimized/halloween/regina/2c57ab9acb01-256.webp 256w, /media/film/optimized/halloween/regina/2c57ab9acb01-320.webp 320w, /media/film/optimized/halloween/regina/2c57ab9acb01-400.webp 400w, /media/film/optimized/halloween/regina/2c57ab9acb01-480.webp 480w, /media/film/optimized/halloween/regina/2c57ab9acb01-640.webp 640w, /media/film/optimized/halloween/regina/7e8e5679af07-800.webp 800w, /media/film/optimized/halloween/regina/7e8e5679af07-1250.webp 1250w"
    }
  ],
  "halloween:1": [
    {
      "src": "/media/film/optimized/halloween/arrival/eb40dee702e4-1600.webp",
      "srcset": "/media/film/optimized/halloween/arrival/b65e9ad1eb86-192.webp 192w, /media/film/optimized/halloween/arrival/b65e9ad1eb86-256.webp 256w, /media/film/optimized/halloween/arrival/b65e9ad1eb86-320.webp 320w, /media/film/optimized/halloween/arrival/b65e9ad1eb86-400.webp 400w, /media/film/optimized/halloween/arrival/b65e9ad1eb86-480.webp 480w, /media/film/optimized/halloween/arrival/b65e9ad1eb86-640.webp 640w, /media/film/optimized/halloween/arrival/eb40dee702e4-800.webp 800w, /media/film/optimized/halloween/arrival/eb40dee702e4-1600.webp 1600w"
    },
    {
      "src": "/media/film/optimized/halloween/karen-mouse/1e64cf795f08-1536.webp",
      "srcset": "/media/film/optimized/halloween/karen-mouse/0e8a0626feb2-192.webp 192w, /media/film/optimized/halloween/karen-mouse/0e8a0626feb2-256.webp 256w, /media/film/optimized/halloween/karen-mouse/0e8a0626feb2-320.webp 320w, /media/film/optimized/halloween/karen-mouse/0e8a0626feb2-400.webp 400w, /media/film/optimized/halloween/karen-mouse/0e8a0626feb2-480.webp 480w, /media/film/optimized/halloween/karen-mouse/0e8a0626feb2-640.webp 640w, /media/film/optimized/halloween/karen-mouse/1e64cf795f08-800.webp 800w, /media/film/optimized/halloween/karen-mouse/1e64cf795f08-1536.webp 1536w"
    }
  ],
  "passing-notes": [
    {
      "src": "/media/film/optimized/pink/group/21f693e28d2a-1200.webp",
      "srcset": "/media/film/optimized/pink/group/2a5e41fd89d8-192.webp 192w, /media/film/optimized/pink/group/2a5e41fd89d8-256.webp 256w, /media/film/optimized/pink/group/2a5e41fd89d8-320.webp 320w, /media/film/optimized/pink/group/2a5e41fd89d8-400.webp 400w, /media/film/optimized/pink/group/2a5e41fd89d8-480.webp 480w, /media/film/optimized/pink/group/2a5e41fd89d8-640.webp 640w, /media/film/optimized/pink/group/21f693e28d2a-800.webp 800w, /media/film/optimized/pink/group/21f693e28d2a-1200.webp 1200w"
    }
  ],
  "lunch-table": [
    {
      "src": "/media/film/optimized/lunch-invite/01/f980a0e68274-1600.webp",
      "srcset": "/media/film/optimized/lunch-invite/01/fc9ce647400c-192.webp 192w, /media/film/optimized/lunch-invite/01/fc9ce647400c-256.webp 256w, /media/film/optimized/lunch-invite/01/fc9ce647400c-320.webp 320w, /media/film/optimized/lunch-invite/01/fc9ce647400c-400.webp 400w, /media/film/optimized/lunch-invite/01/fc9ce647400c-480.webp 480w, /media/film/optimized/lunch-invite/01/fc9ce647400c-640.webp 640w, /media/film/optimized/lunch-invite/01/f980a0e68274-800.webp 800w, /media/film/optimized/lunch-invite/01/f980a0e68274-1600.webp 1600w"
    },
    {
      "src": "/media/film/optimized/lunch-refusal/01/533f8688a684-1600.webp",
      "srcset": "/media/film/optimized/lunch-refusal/01/c295a59dfda2-192.webp 192w, /media/film/optimized/lunch-refusal/01/c295a59dfda2-256.webp 256w, /media/film/optimized/lunch-refusal/01/c295a59dfda2-320.webp 320w, /media/film/optimized/lunch-refusal/01/c295a59dfda2-400.webp 400w, /media/film/optimized/lunch-refusal/01/c295a59dfda2-480.webp 480w, /media/film/optimized/lunch-refusal/01/c295a59dfda2-640.webp 640w, /media/film/optimized/lunch-refusal/01/533f8688a684-800.webp 800w, /media/film/optimized/lunch-refusal/01/533f8688a684-1600.webp 1600w"
    }
  ]
}
export function preloadChapterPrints(spread, side = 0, narrow = false) {
  if (!spread) return
  const items = prints[`${spread.id}:${spread.part}`] || prints[spread.id] || []
  const sizes = spread.group ? heroSizes : spread.id === 'lunch-table' ? lunchSizes : printSizes
  for (const item of (narrow && items.length > 1 ? [items[side] || items[0]] : items)) {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    link.imageSrcset = item.srcset
    link.imageSizes = sizes
    link.fetchPriority = 'high'
    document.head.append(link)
  }
}
