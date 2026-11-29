import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
// Vite already installs this parser with the locked build dependencies.
import postcss from 'postcss'
import { createLeafActivity } from '../src/components/book/leafActivity.js'

const cssFiles = globSync('src/**/*.css').map((file) =>
  postcss.parse(readFileSync(file, 'utf8'), { from: file }),
)
const compositorProperties = new Set([
  'transform',
  'opacity',
  'translate',
  'rotate',
  'scale',
])

test('every infinite CSS animation uses only compositor properties', () => {
  const keyframes = new Map()
  const rules = new Map()
  for (const css of cssFiles) {
    css.walkAtRules(/keyframes$/, (rule) => {
      const name = rule.params.trim().replace(/^['"]|['"]$/g, '')
      const properties = keyframes.get(name) ?? new Set()
      rule.walkDecls(({ prop }) => properties.add(prop))
      keyframes.set(name, properties)
    })
    css.walkRules((rule) => {
      const animations = (rule.nodes ?? []).filter(
        (node) =>
          node.type === 'decl' &&
          /^animation(?:-name|-iteration-count)?$/.test(node.prop),
      )
      if (animations.length)
        rules.set(rule.selector, [
          ...(rules.get(rule.selector) ?? []),
          ...animations,
        ])
    })
  }

  function nameIn(value) {
    return postcss.list
      .space(value)
      .map((token) => token.replace(/^['"]|['"]$/g, ''))
      .find((name) => keyframes.has(name))
  }
  function check(name, declaration) {
    const at =
      declaration.source.input.file + ':' + declaration.source.start.line
    assert.ok(
      name,
      'Missing explicit keyframes for ' + declaration.toString() + ' at ' + at,
    )
    const expensive = [...keyframes.get(name)].filter(
      (property) => !compositorProperties.has(property),
    )
    assert.deepEqual(expensive, [], name + ' at ' + at)
  }

  for (const declarations of rules.values()) {
    for (const declaration of declarations) {
      const { prop, value } = declaration
      const list = postcss.list.comma(value)
      if (prop === 'animation') {
        for (const animation of list) {
          if (postcss.list.space(animation).includes('infinite'))
            check(nameIn(animation), declaration)
        }
      }
      if (prop === 'animation-iteration-count' && list.includes('infinite')) {
        const named = declarations.flatMap(({ prop, value }) =>
          prop === 'animation-name' || prop === 'animation'
            ? postcss.list.comma(value)
            : [],
        )
        // Separate declarations can come from several media rules for a selector.
        assert.ok(
          named.length,
          'Infinite iteration count needs explicit animation names',
        )
        named
          .filter((name) => name !== 'none')
          .forEach((value) => check(nameIn(value), declaration))
      }
    }
  }
})

test('one activity layer pauses inactive leaves and their pseudo-elements', () => {
  const central = []
  for (const css of cssFiles) {
    css.walkDecls('animation-play-state', (decl) => {
      if (decl.value !== 'paused') return
      const selector = decl.parent.selector
      if (
        selector.includes('[data-frozen]') ||
        selector.includes('[data-paused-strip')
      )
        return
      central.push(decl)
    })
  }
  assert.equal(central.length, 1)
  const [pause] = central
  assert.equal(pause.parent.parent.params, 'activity')
  assert.equal(pause.important, true)
  for (const selector of [
    ".leaf:not([data-active='true'])",
    "[data-paused='true']",
    '*::before',
    '*::after',
  ])
    assert.ok(pause.parent.selector.includes(selector), selector)
})

test('the visible leaf flag follows intersections, flip run and tab visibility', (t) => {
  const observers = []
  class Observer {
    constructor(callback) {
      this.callback = callback
      observers.push(this)
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  const doc = Object.assign(new EventTarget(), { hidden: false })
  for (const [name, value] of Object.entries({
    IntersectionObserver: Observer,
    ResizeObserver: Observer,
    MutationObserver: Observer,
  })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous)
      else delete globalThis[name]
    })
  }

  const root = { children: [], ownerDocument: doc }
  const leaves = [0, 1].map((index) => ({
    classList: { contains: (name) => name === 'leaf' },
    dataset: { leafIndex: String(index) },
    parentElement: root,
    style: { setProperty: t.mock.fn() },
  }))
  root.children.push(...leaves)

  const activity = createLeafActivity()
  const stop = activity.observe(root)
  t.after(stop)
  const [view, size] = observers
  const states = () => leaves.map((leaf) => leaf.dataset.active)
  assert.deepEqual(states(), ['false', 'false'])

  view.callback(
    leaves.map((target) => ({
      target,
      isIntersecting: true,
      intersectionRatio: 1,
    })),
  )
  assert.deepEqual(states(), ['true', 'true'])
  assert.equal(activity.isActive(1), true)
  size.callback([
    { target: leaves[0], contentRect: { width: 480, height: 640 } },
  ])
  assert.deepEqual(
    leaves[0].style.setProperty.mock.calls.map(({ arguments: args }) => args),
    [
      ['--leaf-width', '480px'],
      ['--leaf-height', '640px'],
    ],
  )

  activity.setEnabled(false)
  assert.equal(activity.isActive(), false)
  assert.deepEqual(states(), ['false', 'false'])
  activity.setEnabled(true)
  view.callback([
    { target: leaves[1], isIntersecting: false, intersectionRatio: 0 },
  ])
  assert.deepEqual(states(), ['true', 'false'])
  assert.equal(activity.isActive(1), false)

  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.deepEqual(states(), ['false', 'false'])
})
