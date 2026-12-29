'use client'
import { useSyncExternalStore } from 'react'
import { PAINTS } from './site'

export type Check = { width: number; length: number; height: number; sofa: number; unit: 'ft' | 'm' }
type State = { paint: { name: string; hex: string }; check: Check; touched: boolean }
const initial: State = { paint: PAINTS[0], check: { width: 4.27, length: 5.18, height: 2.9, sofa: 2.13, unit: 'ft' }, touched: false }
let state = initial
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useStore = () => useSyncExternalStore(sub, () => state, () => initial)

export const luminance = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
/** Repaints the walls and every painted part of the page. Text on it is whichever of white or ink reads better. */
export function setPaint(paint: { name: string; hex: string }) {
  state = { ...state, paint }
  const l = luminance(paint.hex)
  const white = 1.05 / (l + 0.05), ink = (l + 0.05) / (0.0088 + 0.05)
  const s = document.documentElement.style
  s.setProperty('--paint', paint.hex)
  s.setProperty('--on-paint', white >= ink ? '#ffffff' : '#14191b')
  emit()
}
export function setCheck(c: Partial<Check>) { state = { ...state, check: { ...state.check, ...c }, touched: true }; emit() }
