'use client'
import { useSyncExternalStore } from 'react'

/* Tiny shared flag: the loading screen sets it when it starts to leave,
   and the hero waits for it before its headline rises. */
let done = false
const listeners = new Set<() => void>()

export function finishIntro() {
  if (done) return
  done = true
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => { listeners.delete(l) }
}

export function useIntroDone() {
  return useSyncExternalStore(subscribe, () => done, () => false)
}
