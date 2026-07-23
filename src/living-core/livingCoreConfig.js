const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

export const LIVING_CORE_SESSION_KEY = 'devclub-living-core-seen'

export const routeVariants = {
  '/': 'home',
  '/sobre': 'about',
  '/solucoes': 'solutions',
  '/equipe': 'team',
  '/projetos': 'projects',
  '/contato': 'contact',
}

export const routeStates = {
  home: {
    shellScale: [1, 1, 1],
    orbitScale: [1, .82, 1],
    rotation: [.12, -.22, -.04],
    connectionOpacity: .24,
    energy: 1,
  },
  about: {
    shellScale: [.92, 1.08, .92],
    orbitScale: [.86, 1.16, .9],
    rotation: [.22, .08, .16],
    connectionOpacity: .16,
    energy: .7,
  },
  solutions: {
    shellScale: [1.08, .94, .92],
    orbitScale: [1.14, .78, 1],
    rotation: [.18, -.4, -.12],
    connectionOpacity: .34,
    energy: .86,
  },
  team: {
    shellScale: [1.02, 1.02, 1.02],
    orbitScale: [.94, .94, 1.08],
    rotation: [-.1, .3, .12],
    connectionOpacity: .42,
    energy: .78,
  },
  projects: {
    shellScale: [1.14, .88, .9],
    orbitScale: [1.22, .74, .92],
    rotation: [.26, .18, -.2],
    connectionOpacity: .28,
    energy: .82,
  },
  contact: {
    shellScale: [.92, .92, .92],
    orbitScale: [1.04, .74, .94],
    rotation: [.06, -.12, .08],
    connectionOpacity: .14,
    energy: .46,
  },
  'not-found': {
    shellScale: [.78, .78, .78],
    orbitScale: [.76, 1.08, .84],
    rotation: [.34, -.34, .28],
    connectionOpacity: .09,
    energy: .34,
  },
}

export const qualityProfiles = {
  high: { particles: 180, connections: 52, fps: 60, dpr: [1, 1.5], detail: 2 },
  standard: { particles: 124, connections: 36, fps: 45, dpr: [.85, 1.25], detail: 1 },
  mobile: { particles: 56, connections: 14, fps: 30, dpr: [.7, 1], detail: 1 },
  low: { particles: 48, connections: 12, fps: 24, dpr: [.65, .85], detail: 0 },
}

export function livingCoreVariant(path) {
  return routeVariants[path] ?? 'not-found'
}

function seeded(index, salt = 1) {
  const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453
  return value - Math.floor(value)
}

function setPoint(points, index, x, y, z) {
  const offset = index * 3
  points[offset] = x
  points[offset + 1] = y
  points[offset + 2] = z
}

function buildHome(points, count) {
  for (let index = 0; index < count; index += 1) {
    const vertical = 1 - 2 * ((index + .5) / count)
    const radius = Math.sqrt(Math.max(0, 1 - vertical * vertical))
    const angle = GOLDEN_ANGLE * index
    const pulse = 1 + Math.sin(index * 2.17) * .09
    setPoint(
      points,
      index,
      Math.cos(angle) * radius * 1.28 * pulse,
      vertical * 1.18,
      Math.sin(angle) * radius * 1.1 * pulse,
    )
  }
}

function buildAbout(points, count) {
  for (let index = 0; index < count; index += 1) {
    const ring = index % 5
    const angle = (index / count) * Math.PI * 10 + ring * .21
    const radius = .42 + ring * .22
    setPoint(
      points,
      index,
      Math.cos(angle) * radius,
      ((ring - 2) * .28) + Math.sin(angle * .5) * .08,
      Math.sin(angle) * radius * .72,
    )
  }
}

function buildSolutions(points, count) {
  const columns = Math.ceil(Math.cbrt(count))
  for (let index = 0; index < count; index += 1) {
    const x = index % columns
    const y = Math.floor(index / columns) % columns
    const z = Math.floor(index / (columns * columns))
    const spread = 2.2 / Math.max(columns - 1, 1)
    setPoint(
      points,
      index,
      -1.1 + x * spread + (seeded(index, 2) - .5) * .08,
      -1.1 + y * spread + (seeded(index, 3) - .5) * .08,
      -.9 + z * spread + (seeded(index, 4) - .5) * .08,
    )
  }
}

function buildTeam(points, count) {
  const centers = [
    [-.72, .38, .22],
    [.62, .58, -.2],
    [-.3, -.62, -.3],
    [.66, -.48, .3],
  ]
  for (let index = 0; index < count; index += 1) {
    const center = centers[index % centers.length]
    const angle = seeded(index, 5) * Math.PI * 2
    const vertical = seeded(index, 6) * 2 - 1
    const radius = .12 + seeded(index, 7) * .34
    const planar = Math.sqrt(Math.max(0, 1 - vertical * vertical))
    setPoint(
      points,
      index,
      center[0] + Math.cos(angle) * planar * radius,
      center[1] + vertical * radius,
      center[2] + Math.sin(angle) * planar * radius,
    )
  }
}

function buildProjects(points, count) {
  for (let index = 0; index < count; index += 1) {
    const layer = Math.floor(index / 4) % 6
    const side = index % 4
    const progress = ((Math.floor(index / 24) * 4 + (index % 4)) % 17) / 16
    const size = 1.16 - layer * .105
    const depth = (layer - 2.5) * .16
    let x
    let y
    if (side === 0) {
      x = -size + progress * size * 2
      y = size
    } else if (side === 1) {
      x = size
      y = size - progress * size * 2
    } else if (side === 2) {
      x = size - progress * size * 2
      y = -size
    } else {
      x = -size
      y = -size + progress * size * 2
    }
    setPoint(points, index, x, y, depth)
  }
}

function buildContact(points, count) {
  for (let index = 0; index < count; index += 1) {
    const band = index % 3
    const progress = index / Math.max(count - 1, 1)
    const angle = -.78 * Math.PI + progress * Math.PI * 1.56
    const radius = .72 + band * .22
    setPoint(
      points,
      index,
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * .9,
      (band - 1) * .18 + Math.sin(progress * Math.PI) * .12,
    )
  }
}

function buildNotFound(points, count) {
  for (let index = 0; index < count; index += 1) {
    const progress = index / Math.max(count - 1, 1)
    const angle = index * .72
    const radius = .24 + progress * 1.12
    const dispersion = .6 + seeded(index, 8) * .78
    setPoint(
      points,
      index,
      Math.cos(angle) * radius * dispersion + (seeded(index, 9) - .5) * .5,
      1.05 - progress * 2.1 + (seeded(index, 10) - .5) * .3,
      Math.sin(angle) * radius * .62 + (seeded(index, 11) - .5) * .45,
    )
  }
}

const builders = {
  home: buildHome,
  about: buildAbout,
  solutions: buildSolutions,
  team: buildTeam,
  projects: buildProjects,
  contact: buildContact,
  'not-found': buildNotFound,
}

export function buildParticlePositions(variant, count) {
  const points = new Float32Array(count * 3)
  ;(builders[variant] ?? buildNotFound)(points, count)
  return points
}

export function buildDispersedPositions(target) {
  const points = new Float32Array(target.length)
  for (let index = 0; index < target.length / 3; index += 1) {
    const offset = index * 3
    const expansion = 1.8 + seeded(index, 12) * 1.8
    points[offset] = target[offset] * expansion + (seeded(index, 13) - .5) * 2.4
    points[offset + 1] = target[offset + 1] * expansion + (seeded(index, 14) - .5) * 2.2
    points[offset + 2] = target[offset + 2] * expansion + (seeded(index, 15) - .5) * 2
  }
  return points
}
