import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export const navigationRequestEvent = 'devclub:navigation-request'
export const transitionTimings = {
  routeCommit: 250,
  complete: 620,
}

function reducedMotionEnabled() {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  } catch {
    return false
  }
}

function destinationFrom(value) {
  const url = new URL(value, window.location.href)
  return {
    href: `${url.pathname}${url.search}${url.hash}`,
    path: url.pathname,
  }
}

export function useRouteTransition() {
  const [route, setRoute] = useState(() => ({
    path: window.location.pathname,
    pendingPath: null,
    transitionState: 'idle',
    transitionVersion: 0,
    focusVersion: 0,
    shouldFocus: false,
  }))
  const timersRef = useRef([])
  const activeRef = useRef(null)
  const tokenRef = useRef(0)

  useEffect(() => {
    const clearTimers = () => {
      for (const timer of timersRef.current) window.clearTimeout(timer)
      timersRef.current = []
    }

    const commit = (active) => {
      if (!active || active.committed) return
      active.committed = true
      setRoute((current) => ({
        ...current,
        path: active.destination.path,
        pendingPath: active.destination.path,
        transitionState: 'revealing',
        shouldFocus: false,
      }))
    }

    const complete = (active) => {
      if (!active || active.token !== tokenRef.current) return
      commit(active)
      clearTimers()
      activeRef.current = null
      flushSync(() => {
        setRoute((current) => ({
          ...current,
          path: active.destination.path,
          pendingPath: null,
          transitionState: 'idle',
          focusVersion: current.focusVersion + 1,
          shouldFocus: true,
        }))
      })
      if (active.historyMode === 'push' && !active.historyCommitted) {
        window.history.pushState({}, '', active.destination.href)
        active.historyCommitted = true
      }
    }

    const navigate = (value, historyMode = 'push') => {
      const destination = destinationFrom(value)
      clearTimers()
      const active = {
        token: tokenRef.current + 1,
        destination,
        historyMode,
        committed: false,
        historyCommitted: historyMode === 'none',
      }
      tokenRef.current = active.token
      activeRef.current = active

      if (reducedMotionEnabled()) {
        complete(active)
        return
      }

      setRoute((current) => ({
        ...current,
        pendingPath: destination.path,
        transitionState: 'covering',
        transitionVersion: current.transitionVersion + 1,
        shouldFocus: false,
      }))
      timersRef.current = [
        window.setTimeout(() => {
          if (active.token === tokenRef.current) commit(active)
        }, transitionTimings.routeCommit),
        window.setTimeout(() => complete(active), transitionTimings.complete),
      ]
    }

    const onRequest = (event) => navigate(event.detail.href, 'push')
    const onPopState = () => navigate(window.location.href, 'none')
    const media = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
    const onMotionChange = (event) => {
      if (event.matches && activeRef.current) complete(activeRef.current)
    }

    window.addEventListener(navigationRequestEvent, onRequest)
    window.addEventListener('popstate', onPopState)
    if (typeof media?.addEventListener === 'function') {
      media.addEventListener('change', onMotionChange)
    } else {
      media?.addListener?.(onMotionChange)
    }
    return () => {
      clearTimers()
      window.removeEventListener(navigationRequestEvent, onRequest)
      window.removeEventListener('popstate', onPopState)
      if (typeof media?.removeEventListener === 'function') {
        media.removeEventListener('change', onMotionChange)
      } else {
        media?.removeListener?.(onMotionChange)
      }
    }
  }, [])

  return route
}
