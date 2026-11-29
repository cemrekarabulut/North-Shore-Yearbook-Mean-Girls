import { Egg } from '../../design/Egg'
import { useStyle } from './Style'
import { useEffect, useReducer, useState } from 'react'
import { calculate, initialCalc, limitLine } from '../../utils/calculator'
const keys = [
  'C',
  '±',
  '%',
  '/',
  '7',
  '8',
  '9',
  '*',
  '4',
  '5',
  '6',
  '-',
  '1',
  '2',
  '3',
  '+',
  'Backspace',
  '0',
  '.',
  '=',
]
const labels = {
  '±': 'Change sign',
  '%': 'Percent',
  '/': 'Divide',
  '*': 'Multiply',
  '-': 'Subtract',
  '+': 'Add',
  '.': 'Decimal point',
  '=': 'Equals',
  C: 'Clear',
}
const quickExamples = [
  ['1+0=', ['1', '+', '0', '=']],
  ['25%', ['2', '5', '%']],
  ['9/0=', ['9', '/', '0', '=']],
]
export function Calculator({ still }) {
  const { discoverSecret, found } = useStyle()
  const [state, send] = useReducer(calculate, initialCalc)
  const [expression, setExpression] = useState('')
  const [answer, setAnswer] = useState('')
  useEffect(() => {
    if (!still && state.display === limitLine && !found.includes('limit'))
      discoverSecret('limit')
  }, [state.display, discoverSecret, found, still])
  function evaluate(e) {
    e.preventDefault()
    const match = expression
      .trim()
      .match(/^(-?\d+(?:\.\d+)?)\s*([+*%/−-])\s*(-?\d+(?:\.\d+)?)=?$/)
    if (!match) {
      setAnswer('Enter two numbers and an operator.')
      return
    }
    const a = Number(match[1]),
      b = Number(match[3]),
      op = match[2]
    if ((op === '/' || op === '%') && b === 0) {
      setAnswer(limitLine)
      if (!still) discoverSecret('limit')
      return
    }
    const result =
      op === '+'
        ? a + b
        : op === '*'
          ? a * b
          : op === '/'
            ? a / b
            : op === '%'
              ? a % b
              : a - b
    setAnswer(
      Number.isFinite(result)
        ? String(Number(result.toPrecision(12)))
        : 'Out of range',
    )
  }
  function type(e) {
    const activatesControl =
      ['Enter', ' '].includes(e.key) && e.target.closest('button, summary')
    if (e.target.matches('input') || activatesControl) return
    const key = { Enter: '=', Escape: 'C' }[e.key] || e.key
    if (e.ctrlKey || e.metaKey || e.altKey || !keys.includes(key)) return
    e.preventDefault()
    e.stopPropagation()
    send(key)
  }
  function play(sequence) {
    sequence.forEach((key) => send(key))
  }
  return (
    <section
      className="chalk-calc faculty-calculator"
      role="group"
      aria-label="Ms. Norbury’s calculator"
      data-local-keys
      tabIndex={0}
      onKeyDown={type}
    >
      <h3>Ms. Norbury’s calculator</h3>
      <form onSubmit={evaluate} className="calc-direct">
        <label>
          Write an equation
          <input
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="1%0 or 12/3"
            maxLength={40}
          />
        </label>
        <Egg id="limit" type="submit" disabled={still}>
          <span aria-hidden="true">=</span>
        </Egg>
        <output role="status" hidden={!answer}>
          {answer}
        </output>
      </form>
      <details className="calc-keypad">
        <summary>Open the keypad</summary>
        <output aria-live="polite">
          {state.display}
          {state.display === limitLine && <i aria-hidden="true"> ∞</i>}
        </output>
        <small className="calc-trace">{state.trace || 'Example: 12+4='}</small>
        <div>
          {keys.map((key) => (
            <button
              type="button"
              key={key}
              aria-label={labels[key] || key}
              onClick={() => send(key)}
            >
              {{ '/': '÷', '*': '×', Backspace: '⌫' }[key] || key}
            </button>
          ))}
        </div>
        <div className="calc-examples">
          {quickExamples.map(([label, sequence]) => (
            <button type="button" key={label} onClick={() => play(sequence)}>
              {label}
            </button>
          ))}
        </div>
      </details>
    </section>
  )
}
