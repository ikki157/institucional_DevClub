import './AnimatedBackground.css'
import { livingCoreVariant } from '../living-core/livingCoreConfig'

export function AnimatedBackground({ path }) {
  const variant = livingCoreVariant(path)

  return (
    <div
      className={`animated-background animated-background--${variant}`}
      data-animated-background=""
      data-variant={variant}
      aria-hidden="true"
    >
      <span className="animated-background__layer animated-background__mesh" />
      <span className="animated-background__layer animated-background__pattern" />
      <span className="animated-background__layer animated-background__orbit" />
    </div>
  )
}
