import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  buildDispersedPositions,
  buildParticlePositions,
  qualityProfiles,
  routeStates,
} from './livingCoreConfig'

function damp(current, target, smoothing, delta) {
  return THREE.MathUtils.damp(current, target, smoothing, Math.min(delta, .05))
}

function createOrbitGeometry() {
  const positions = []
  const rings = [
    { x: 1.48, y: .72, z: 0, tilt: .42 },
    { x: 1.22, y: .92, z: .12, tilt: -1.02 },
    { x: .96, y: .48, z: -.1, tilt: 1.36 },
  ]
  for (const ring of rings) {
    const segments = 72
    for (let index = 0; index < segments; index += 1) {
      const first = (index / segments) * Math.PI * 2
      const second = ((index + 1) / segments) * Math.PI * 2
      for (const angle of [first, second]) {
        const x = Math.cos(angle) * ring.x
        const baseY = Math.sin(angle) * ring.y
        positions.push(
          x,
          baseY * Math.cos(ring.tilt) - ring.z * Math.sin(ring.tilt),
          baseY * Math.sin(ring.tilt) + ring.z * Math.cos(ring.tilt),
        )
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geometry
}

function FrameDriver({ active, fps }) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    if (!active) {
      invalidate()
      return undefined
    }
    let frameId
    let lastFrame = 0
    const interval = 1000 / fps
    const tick = (time) => {
      if (time - lastFrame >= interval) {
        lastFrame = time
        invalidate()
      }
      frameId = window.requestAnimationFrame(tick)
    }
    frameId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frameId)
  }, [active, fps, invalidate])

  return null
}

function RendererLifecycle({
  onContextLost,
  onContextRestored,
  onDiagnostics,
  onReady,
  particles,
}) {
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const reportedRef = useRef(false)
  const framesRef = useRef(0)

  useEffect(() => {
    const canvas = gl.domElement
    const handleLost = (event) => {
      event.preventDefault()
      onContextLost()
    }
    const handleRestored = () => {
      onContextRestored()
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', handleLost)
    canvas.addEventListener('webglcontextrestored', handleRestored)
    onReady()
    return () => {
      canvas.removeEventListener('webglcontextlost', handleLost)
      canvas.removeEventListener('webglcontextrestored', handleRestored)
    }
  }, [gl, invalidate, onContextLost, onContextRestored, onReady])

  useFrame(() => {
    framesRef.current += 1
    if (reportedRef.current || framesRef.current < 4) return
    reportedRef.current = true
    onDiagnostics({
      dpr: Number(gl.getPixelRatio().toFixed(2)),
      drawCalls: gl.info.render.calls,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      particles,
    })
  })

  return null
}

function LivingCoreStructure({
  active,
  entryStartedAt,
  introActive,
  onPerformanceDecline,
  pointerRef,
  profile,
  scrollRef,
  theme,
  transitionState,
  variant,
}) {
  const settings = qualityProfiles[profile]
  const groupRef = useRef(null)
  const shellRef = useRef(null)
  const orbitRef = useRef(null)
  const energyRef = useRef(null)
  const particleRef = useRef(null)
  const networkRef = useRef(null)
  const connectionMaterialRef = useRef(null)
  const pointerCurrentRef = useRef({ x: 0, y: 0 })
  const performanceRef = useRef({ elapsed: 0, frames: 0, slowWindows: 0, reported: false })
  const declineTimerRef = useRef(null)
  const [initialState] = useState(() => ({ intro: introActive, variant }))

  const targetPositions = useMemo(
    () => buildParticlePositions(variant, settings.particles),
    [settings.particles, variant],
  )
  const particleGeometry = useMemo(() => {
    const target = buildParticlePositions(initialState.variant, settings.particles)
    const initial = initialState.intro ? buildDispersedPositions(target) : target.slice()
    const geometry = new THREE.BufferGeometry()
    const attribute = new THREE.BufferAttribute(initial, 3)
    attribute.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('position', attribute)
    return geometry
  }, [initialState, settings.particles])
  const connectionGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const attribute = new THREE.BufferAttribute(new Float32Array(settings.connections * 6), 3)
    attribute.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('position', attribute)
    return geometry
  }, [settings.connections])
  const orbitGeometry = useMemo(() => createOrbitGeometry(), [])

  useEffect(() => () => {
    particleGeometry.dispose()
    connectionGeometry.dispose()
    orbitGeometry.dispose()
    if (declineTimerRef.current) window.clearTimeout(declineTimerRef.current)
  }, [
    connectionGeometry,
    orbitGeometry,
    particleGeometry,
  ])

  useFrame(({ clock, viewport }, delta) => {
    if (!active || !groupRef.current || !particleRef.current) return
    const safeDelta = Math.min(delta, .05)
    const elapsed = clock.elapsedTime
    const state = routeStates[variant]
    const pointer = pointerRef.current
    const currentPointer = pointerCurrentRef.current
    currentPointer.x = damp(currentPointer.x, pointer.x, 4.2, safeDelta)
    currentPointer.y = damp(currentPointer.y, pointer.y, 4.2, safeDelta)

    const mobileComposition = profile === 'mobile' || profile === 'low' || viewport.width < 5.2
    const baseX = mobileComposition ? .88 : 1.68
    const baseY = mobileComposition ? -.72 : .02
    const baseScale = mobileComposition ? .58 : .94
    const scroll = scrollRef.current
    const organicX = Math.sin(elapsed * .21) * .045 + Math.cos(elapsed * .09) * .02
    const organicY = Math.sin(elapsed * .27 + 1.1) * .065 + Math.cos(elapsed * .13) * .024
    const organicZ = Math.sin(elapsed * .17 + .6) * .035
    const transitionScale = transitionState === 'covering'
      ? 1.24
      : transitionState === 'revealing'
        ? .93
        : 1
    const introElapsed = Math.max(0, (performance.now() - entryStartedAt) / 1000)
    const introApproach = introActive ? THREE.MathUtils.smoothstep(introElapsed, 0, 2.05) : 1
    const targetScale = baseScale * transitionScale * (.86 + introApproach * .14)

    groupRef.current.position.x = damp(
      groupRef.current.position.x,
      baseX + organicX + currentPointer.x * .035,
      3.8,
      safeDelta,
    )
    groupRef.current.position.y = damp(
      groupRef.current.position.y,
      baseY + organicY - scroll * .12 - currentPointer.y * .025,
      3.6,
      safeDelta,
    )
    groupRef.current.position.z = damp(
      groupRef.current.position.z,
      organicZ + scroll * .14,
      3.2,
      safeDelta,
    )
    groupRef.current.scale.x = damp(groupRef.current.scale.x, targetScale, 4.4, safeDelta)
    groupRef.current.scale.y = damp(groupRef.current.scale.y, targetScale, 4.4, safeDelta)
    groupRef.current.scale.z = damp(groupRef.current.scale.z, targetScale, 4.4, safeDelta)
    groupRef.current.rotation.x = damp(
      groupRef.current.rotation.x,
      state.rotation[0]
        - currentPointer.y * .075
        + scroll * .045
        + Math.sin(elapsed * .16 + .8) * .025,
      3.4,
      safeDelta,
    )
    groupRef.current.rotation.y = damp(
      groupRef.current.rotation.y,
      state.rotation[1]
        + currentPointer.x * .1
        + scroll * .09
        + Math.sin(elapsed * .12) * .065 * state.energy
        + Math.cos(elapsed * .055 + .4) * .025,
      3.4,
      safeDelta,
    )
    groupRef.current.rotation.z = damp(
      groupRef.current.rotation.z,
      state.rotation[2]
        + currentPointer.x * .018
        + Math.sin(elapsed * .1 + 1.7) * .028,
      3.4,
      safeDelta,
    )

    shellRef.current.scale.x = damp(shellRef.current.scale.x, state.shellScale[0], 4.2, safeDelta)
    shellRef.current.scale.y = damp(shellRef.current.scale.y, state.shellScale[1], 4.2, safeDelta)
    shellRef.current.scale.z = damp(shellRef.current.scale.z, state.shellScale[2], 4.2, safeDelta)
    orbitRef.current.scale.x = damp(orbitRef.current.scale.x, state.orbitScale[0], 4, safeDelta)
    orbitRef.current.scale.y = damp(orbitRef.current.scale.y, state.orbitScale[1], 4, safeDelta)
    orbitRef.current.scale.z = damp(orbitRef.current.scale.z, state.orbitScale[2], 4, safeDelta)
    orbitRef.current.rotation.x = Math.sin(elapsed * .11 + .4) * .045 * state.energy
    orbitRef.current.rotation.y = Math.cos(elapsed * .075) * .055 * state.energy
    orbitRef.current.rotation.z = Math.sin(elapsed * .14 + 1.2) * .11 * state.energy
    if (networkRef.current) {
      networkRef.current.rotation.x = Math.sin(elapsed * .085 + .9) * .022 * state.energy
      networkRef.current.rotation.y = Math.cos(elapsed * .105 + .2) * .032 * state.energy
      networkRef.current.rotation.z = Math.sin(elapsed * .07 + 2.1) * .026 * state.energy
    }
    shellRef.current.rotation.x = Math.sin(elapsed * .07 + .5) * .018 * state.energy
    shellRef.current.rotation.z = Math.cos(elapsed * .095 + .8) * .022 * state.energy
    const energyPulse = 1
      + (
        Math.sin(elapsed * .43)
        + Math.sin(elapsed * .71 + 1.4) * .55
      ) * .018 * state.energy
    energyRef.current.scale.setScalar(energyPulse)

    const connectionMaterial = connectionMaterialRef.current
    if (connectionMaterial) {
      connectionMaterial.opacity = damp(
        connectionMaterial.opacity,
        state.connectionOpacity * (theme === 'dark' ? .62 : .48),
        4,
        safeDelta,
      )
    }

    const current = particleGeometry.getAttribute('position')
    const morph = 1 - Math.exp(-safeDelta * (introActive ? 2.6 : 5.8))
    for (let index = 0; index < current.array.length; index += 1) {
      current.array[index] += (targetPositions[index] - current.array[index]) * morph
    }
    current.needsUpdate = true

    const connections = connectionGeometry.getAttribute('position')
    for (let index = 0; index < settings.connections; index += 1) {
      const first = (index * 7) % settings.particles
      const second = (index * 13 + 17) % settings.particles
      const lineOffset = index * 6
      const firstOffset = first * 3
      const secondOffset = second * 3
      connections.array[lineOffset] = current.array[firstOffset]
      connections.array[lineOffset + 1] = current.array[firstOffset + 1]
      connections.array[lineOffset + 2] = current.array[firstOffset + 2]
      connections.array[lineOffset + 3] = current.array[secondOffset]
      connections.array[lineOffset + 4] = current.array[secondOffset + 1]
      connections.array[lineOffset + 5] = current.array[secondOffset + 2]
    }
    connections.needsUpdate = true

    const performanceSample = performanceRef.current
    performanceSample.elapsed += Math.min(delta, .5)
    performanceSample.frames += 1
    if (performanceSample.elapsed >= 2.4 && !performanceSample.reported) {
      const fps = performanceSample.frames / performanceSample.elapsed
      const expected = settings.fps
      performanceSample.slowWindows = fps < expected * .68 ? performanceSample.slowWindows + 1 : 0
      performanceSample.elapsed = 0
      performanceSample.frames = 0
      if (performanceSample.slowWindows >= 2) {
        performanceSample.reported = true
        declineTimerRef.current = window.setTimeout(() => onPerformanceDecline(fps), 0)
      }
    }
  })

  return (
    <group ref={groupRef} scale={introActive ? .86 : 1}>
      <group ref={shellRef}>
        <mesh>
          <icosahedronGeometry args={[1.3, settings.detail]} />
          <meshBasicMaterial
            color={theme === 'dark' ? '#b8c5a5' : '#494c3c'}
            wireframe
            transparent
            opacity={theme === 'dark' ? .18 : .13}
            depthTest
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[.48, .34, .14]} scale={.72}>
          <octahedronGeometry args={[1.24, settings.detail > 0 ? 1 : 0]} />
          <meshBasicMaterial
            color="#b5d900"
            wireframe
            transparent
            opacity={theme === 'dark' ? .16 : .12}
            depthTest
            depthWrite={false}
          />
        </mesh>
      </group>
      <lineSegments ref={orbitRef} geometry={orbitGeometry}>
        <lineBasicMaterial
          color={theme === 'dark' ? '#dce4cc' : '#494c3c'}
          transparent
          opacity={theme === 'dark' ? .25 : .18}
          depthTest
          depthWrite={false}
        />
      </lineSegments>
      <group ref={networkRef}>
        <points ref={particleRef} geometry={particleGeometry}>
          <pointsMaterial
            color="#b5d900"
            size={profile === 'mobile' || profile === 'low' ? .04 : .046}
            sizeAttenuation
            transparent
            opacity={theme === 'dark' ? .44 : .31}
            depthTest
            depthWrite={false}
            blending={theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </points>
        <lineSegments geometry={connectionGeometry}>
          <lineBasicMaterial
            ref={connectionMaterialRef}
            color={theme === 'dark' ? '#b5d900' : '#657500'}
            transparent
            opacity={.16}
            depthTest
            depthWrite={false}
          />
        </lineSegments>
      </group>
      <mesh ref={energyRef}>
        <icosahedronGeometry args={[.28, 1]} />
        <meshBasicMaterial
          color="#b5d900"
          transparent
          opacity={theme === 'dark' ? .22 : .14}
          depthTest
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export function LivingCoreScene({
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
    <>
      <FrameDriver active={active} fps={settings.fps} />
      <RendererLifecycle
        onContextLost={onContextLost}
        onContextRestored={onContextRestored}
        onDiagnostics={onDiagnostics}
        onReady={onReady}
        particles={settings.particles}
      />
      <LivingCoreStructure
        active={active}
        entryStartedAt={entryStartedAt}
        introActive={introActive}
        onPerformanceDecline={onPerformanceDecline}
        pointerRef={pointerRef}
        profile={profile}
        scrollRef={scrollRef}
        theme={theme}
        transitionState={transitionState}
        variant={variant}
      />
    </>
  )
}
