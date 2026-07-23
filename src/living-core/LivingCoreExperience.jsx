import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { AnimatedBackground } from '../components/AnimatedBackground'
import { useTheme } from '../theme-context'
import {
  LIVING_CORE_SESSION_KEY,
  livingCoreVariant,
  qualityProfiles,
} from './livingCoreConfig'
import './LivingCoreExperience.css'

const LivingCoreCanvas = lazy(() => import('./LivingCoreCanvas'))
const livingCoreModuleStartedAt = typeof performance === 'undefined' ? 0 : performance.now()

function subscribeToMedia(media, listener) {
  if (typeof media?.addEventListener === 'function') {
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }
  if (typeof media?.addListener === 'function') {
    media.addListener(listener)
    return () => media.removeListener(listener)
  }
  return undefined
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    try {
      return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined
    let media
    try {
      media = window.matchMedia('(prefers-reduced-motion: reduce)')
    } catch {
      return undefined
    }
    const update = (event) => setReduced(event.matches)
    return subscribeToMedia(media, update)
  }, [])

  return reduced
}

function useDocumentVisibility() {
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden')

  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  return visible
}

function inspectWebGL() {
  let canvas
  let context
  try {
    canvas = document.createElement('canvas')
    context = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'low-power',
    }) || canvas.getContext('webgl')
    if (!context) return { available: false, software: false }
    const rendererExtension = context.getExtension('WEBGL_debug_renderer_info')
    const renderer = rendererExtension
      ? String(context.getParameter(rendererExtension.UNMASKED_RENDERER_WEBGL))
      : ''
    return {
      available: true,
      software: /swiftshader|llvmpipe|software/i.test(renderer),
    }
  } catch {
    return { available: false, software: false }
  } finally {
    try {
      context?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      // A verificação de capacidade nunca deve impedir o carregamento do site.
    }
  }
}

function detectProfile() {
  const parameters = new URLSearchParams(window.location.search)
  if (parameters.get('livingCoreFallback') === '1') return 'fallback'
  const graphics = inspectWebGL()
  if (!graphics.available) return 'fallback'

  const connection = navigator.connection
  const memory = Number(navigator.deviceMemory || 0)
  const cores = Number(navigator.hardwareConcurrency || 0)
  if (connection?.saveData || (memory > 0 && memory <= 2 && cores > 0 && cores <= 2)) {
    return 'fallback'
  }

  const forcedQuality = parameters.get('livingCoreQuality')
  if (forcedQuality && qualityProfiles[forcedQuality]) return forcedQuality
  if (graphics.software) return 'fallback'

  let coarse
  try {
    coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
  } catch {
    coarse = false
  }
  if (window.innerWidth <= 700 || coarse) return 'mobile'
  if (
    window.innerWidth >= 1200
    && (cores === 0 || cores >= 8)
    && (memory === 0 || memory >= 8)
  ) return 'high'
  return 'standard'
}

function useCapabilityProfile() {
  const [profile, setProfile] = useState(detectProfile)

  useEffect(() => {
    let frame
    const update = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => setProfile(detectProfile()))
    }
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', update)
    }
  }, [])

  return profile
}

function firstSessionVisit() {
  try {
    return window.sessionStorage?.getItem(LIVING_CORE_SESSION_KEY) !== '1'
  } catch {
    return true
  }
}

class LivingCoreBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    this.props.onFailure(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function LivingCoreFallback({ variant }) {
  return (
    <div className={`living-core-fallback living-core-fallback--${variant}`} data-living-core-fallback="">
      <span className="living-core-fallback__orbit living-core-fallback__orbit--outer" />
      <span className="living-core-fallback__orbit living-core-fallback__orbit--inner" />
      <span className="living-core-fallback__shell">
        <i /><i /><i /><i /><i /><i />
      </span>
      <span className="living-core-fallback__energy" />
    </div>
  )
}

function profileAfterDecline(profile) {
  if (profile === 'high') return 'standard'
  if (profile === 'standard') return 'low'
  return 'fallback'
}

export function LivingCoreExperience({
  path,
  pendingPath,
  transitionState,
  transitionVersion,
}) {
  const { theme } = useTheme()
  const reducedMotion = useReducedMotion()
  const visible = useDocumentVisibility()
  const capabilityProfile = useCapabilityProfile()
  const [profile, setProfile] = useState(capabilityProfile)
  const [rendererState, setRendererState] = useState('loading')
  const [diagnostics, setDiagnostics] = useState(null)
  const [introActive, setIntroActive] = useState(() => firstSessionVisit())
  const pointerRef = useRef({ x: 0, y: 0 })
  const scrollRef = useRef(0)
  const performanceDowngradedRef = useRef(false)
  const visualPath = pendingPath ?? path
  const variant = livingCoreVariant(visualPath)
  const canRenderCanvas = profile !== 'fallback' && !reducedMotion
  const active = canRenderCanvas && visible && rendererState !== 'lost'
  const introPlaying = introActive && !reducedMotion

  useEffect(() => {
    if (performanceDowngradedRef.current && capabilityProfile !== 'fallback') return
    setProfile(capabilityProfile)
    setRendererState(capabilityProfile === 'fallback' ? 'fallback' : 'loading')
  }, [capabilityProfile])

  useEffect(() => {
    try {
      window.sessionStorage?.setItem(LIVING_CORE_SESSION_KEY, '1')
    } catch {
      // A experiência continua normalmente sem armazenamento de sessão.
    }
  }, [])

  useEffect(() => {
    if (reducedMotion) return undefined
    if (!introActive) return undefined
    const elapsed = performance.now() - livingCoreModuleStartedAt
    const timer = window.setTimeout(() => setIntroActive(false), Math.max(0, 2100 - elapsed))
    return () => window.clearTimeout(timer)
  }, [introActive, reducedMotion])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.livingCore = canRenderCanvas ? rendererState : 'fallback'
    root.dataset.livingCoreIntro = introPlaying ? 'true' : 'false'
    root.dataset.livingCoreTransition = transitionState
    return () => {
      delete root.dataset.livingCore
      delete root.dataset.livingCoreIntro
      delete root.dataset.livingCoreTransition
    }
  }, [canRenderCanvas, introPlaying, rendererState, transitionState])

  useEffect(() => {
    if (!active) return undefined
    let scrollFrame
    let acceptsPointer = false
    try {
      acceptsPointer = window.matchMedia?.('(pointer: fine)').matches ?? false
    } catch {
      acceptsPointer = false
    }
    const onPointerMove = (event) => {
      if (!acceptsPointer || event.pointerType === 'touch') return
      pointerRef.current.x = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      pointerRef.current.y = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1
    }
    const onScroll = () => {
      if (scrollFrame) return
      scrollFrame = window.requestAnimationFrame(() => {
        const maximum = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
        scrollRef.current = Math.min(1, Math.max(0, window.scrollY / maximum))
        scrollFrame = 0
      })
    }
    if (acceptsPointer) window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      if (acceptsPointer) window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
    }
  }, [active])

  const handleReady = useCallback(() => setRendererState('ready'), [])
  const handleContextLost = useCallback(() => setRendererState('lost'), [])
  const handleContextRestored = useCallback(() => setRendererState('ready'), [])
  const handleFailure = useCallback(() => {
    setProfile('fallback')
    setRendererState('fallback')
  }, [])
  const handleDiagnostics = useCallback((nextDiagnostics) => {
    setDiagnostics(nextDiagnostics)
  }, [])
  const handlePerformanceDecline = useCallback(() => {
    performanceDowngradedRef.current = true
    setProfile((current) => {
      const next = profileAfterDecline(current)
      if (next === 'fallback') setRendererState('fallback')
      return next
    })
  }, [])

  return (
    <>
      <div
        className="living-core-stage"
        data-living-core=""
        data-active={active ? 'true' : 'false'}
        data-profile={canRenderCanvas ? profile : 'fallback'}
        data-renderer={canRenderCanvas ? rendererState : 'fallback'}
        data-variant={variant}
        data-draw-calls={diagnostics?.drawCalls ?? ''}
        data-geometries={diagnostics?.geometries ?? ''}
        data-particles={diagnostics?.particles ?? ''}
        data-textures={diagnostics?.textures ?? ''}
        aria-hidden="true"
      >
        <AnimatedBackground path={visualPath} />
        <div className="living-core-foreground">
          <LivingCoreFallback variant={variant} />
          {canRenderCanvas && (
            <LivingCoreBoundary onFailure={handleFailure}>
              <Suspense fallback={null}>
                <LivingCoreCanvas
                  active={active}
                  entryStartedAt={livingCoreModuleStartedAt}
                  introActive={introPlaying}
                  onContextLost={handleContextLost}
                  onContextRestored={handleContextRestored}
                  onDiagnostics={handleDiagnostics}
                  onPerformanceDecline={handlePerformanceDecline}
                  onReady={handleReady}
                  pointerRef={pointerRef}
                  profile={profile}
                  scrollRef={scrollRef}
                  theme={theme}
                  transitionState={transitionState}
                  variant={variant}
                />
              </Suspense>
            </LivingCoreBoundary>
          )}
        </div>
      </div>
      <div
        key={transitionVersion}
        className={`living-core-route-transition living-core-route-transition--${transitionState}`}
        data-route-transition={transitionState}
        aria-hidden="true"
      >
        <span />
      </div>
    </>
  )
}
