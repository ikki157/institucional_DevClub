import { Canvas } from '@react-three/fiber'
import { LivingCoreScene } from './LivingCoreScene'
import { qualityProfiles } from './livingCoreConfig'

export default function LivingCoreCanvas({
  active,
  entryStartedAt,
  introActive,
  onContextLost,
  onContextRestored,
  onDiagnostics,
  onPerformanceDecline,
  onReady,
  pointerRef,
  profile,
  scrollRef,
  theme,
  transitionState,
  variant,
}) {
  const settings = qualityProfiles[profile]

  return (
    <Canvas
      className="living-core-canvas"
      data-living-core-canvas=""
      aria-hidden="true"
      tabIndex={-1}
      camera={{ position: [0, 0, 6], fov: 42, near: .1, far: 30 }}
      dpr={settings.dpr}
      fallback={null}
      frameloop="demand"
      gl={{
        alpha: true,
        antialias: profile === 'high' || profile === 'standard',
        depth: true,
        failIfMajorPerformanceCaveat: false,
        powerPreference: profile === 'high' ? 'high-performance' : 'low-power',
        preserveDrawingBuffer: false,
        stencil: false,
      }}
      performance={{ min: .55, max: 1, debounce: 500 }}
      resize={{ debounce: { scroll: 120, resize: 80 } }}
    >
      <LivingCoreScene
        active={active}
        entryStartedAt={entryStartedAt}
        introActive={introActive}
        onContextLost={onContextLost}
        onContextRestored={onContextRestored}
        onDiagnostics={onDiagnostics}
        onPerformanceDecline={onPerformanceDecline}
        onReady={onReady}
        pointerRef={pointerRef}
        profile={profile}
        scrollRef={scrollRef}
        theme={theme}
        transitionState={transitionState}
        variant={variant}
      />
    </Canvas>
  )
}
