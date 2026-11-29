import { useState, useEffect, createContext, useContext } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  dateKey,
  demoDate,
  daysUntilNextOct3,
  getCalendarMode,
} from '../utils/calendar'
export const CalendarContext = createContext(null)
export const useBookCalendar = () => useContext(CalendarContext)
export function useCalendarMode() {
  const { search, pathname } = useLocation(),
    navigate = useNavigate()
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const update = () => setToday(new Date())
    const midnight = new Date(today)
    midnight.setHours(24, 0, 0, 0)
    const timer = setTimeout(update, Math.max(100, midnight - Date.now()))
    window.addEventListener('focus', update)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', update)
    }
  }, [today])
  const [saved, setSaved] = useState(() => {
    try {
      return sessionStorage.getItem('ns-demo') || ''
    } catch {
      return ''
    }
  })
  const param =
    new URLSearchParams(search).get('demo') ??
    new URLSearchParams(window.location.search).get('demo')
  const resolved =
    param === 'live' ? null : demoDate(param, today) || demoDate(saved, today)
  const active = resolved ? dateKey(resolved) : ''
  useEffect(() => {
    setSaved(active)
    try {
      sessionStorage.setItem('ns-demo', active)
    } catch {}
  }, [active])
  function choose(value) {
    const params = new URLSearchParams(search)
    // A live-date sentinel overrides an outer (pre-hash) demo parameter.
    params.set('demo', value || 'live')
    const outer = new URL(window.location.href)
    outer.searchParams.delete('demo')
    window.history.replaceState(window.history.state, '', outer)
    setSaved('')
    navigate({ pathname, search: params.toString() }, { replace: true })
  }
  const date = resolved || today,
    key = dateKey(date),
    mode = getCalendarMode(date)
  const pink = date.getDay() === 3
  return {
    mode,
    key,
    weekday: date.getDay(),
    demo: active,
    choose,
    pink,
    days: daysUntilNextOct3(date),
  }
}
