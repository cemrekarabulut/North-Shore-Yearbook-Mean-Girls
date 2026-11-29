import { useEffect, useState } from 'react'
import { auditFlags, measureLeaf } from './layoutAudit'
import './layoutAudit.css'

export default function LayoutAudit({
  page,
  selector = '.reader .surface > .leaf-set',
  standalone = false,
}) {
  const [rows, setRows] = useState([])
  useEffect(() => {
    const root = document.querySelector(selector)
    if (!root) return
    const leaves = () =>
      standalone
        ? [{ node: root, number: 1 }]
        : [...root.children].flatMap((node, index) =>
            node.matches('.leaf:not(.reader-loading)') && node.offsetHeight
              ? [{ node, number: index + 1 }]
              : [],
          )
    const update = () =>
      setRows(
        leaves().map(({ node, number }) => ({
          number,
          ...measureLeaf(node),
        })),
      )
    const resize = new ResizeObserver(update)
    function attach() {
      resize.disconnect()
      leaves().forEach(({ node }) => resize.observe(node))
      update()
    }
    const changes = new MutationObserver(attach)
    changes.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    attach()
    window.addEventListener('resize', update)
    return () => {
      changes.disconnect()
      resize.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [page, selector, standalone])
  return (
    <aside className="layout-audit" aria-label="Development layout audit">
      {rows.map((row) => {
        const { number, fill, words, overflow } = row
        const flags = auditFlags(row)
        return (
          <div
            key={number}
            data-leaf={number}
            data-fill={fill}
            data-words={words}
            data-overflow={overflow}
            data-issue={flags.length > 0}
          >
            Leaf {number} · {fill}% fill · {words} words
            {!!flags.length && <span> · {flags.join(', ')}</span>}
          </div>
        )
      })}
      {rows.length === 2 && Math.abs(rows[0].fill - rows[1].fill) > 20 && (
        <div data-issue="true">Leaf imbalance</div>
      )}
    </aside>
  )
}
