import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import './App.css'
import { content, navigation, projectCases, socialLinks, solutions, teamPlaceholders } from './content/siteContent'
import { ContactForm } from './components/ContactForm'
import { contactEndpoint } from './config/contact'
import { LivingCoreExperience } from './living-core/LivingCoreExperience'
import { navigationRequestEvent, useRouteTransition } from './living-core/navigation'
import { useTheme } from './theme-context'

const iconPaths = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chevron: 'm8 10 4 4 4-4',
  code: 'm8 9-3 3 3 3m8-6 3 3-3 3M13 6l-2 12',
  layers: 'M12 3 3.5 7.5 12 12l8.5-4.5L12 3ZM3.5 12 12 16.5 20.5 12M3.5 16.5 12 21l8.5-4.5',
  compass: 'm15.5 8.5-2.6 4.8-4.8 2.6 2.6-4.8 4.8-2.6ZM12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
  people: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17 11a3 3 0 0 0 0-6M21 20v-1.5a4 4 0 0 0-2.5-3.7',
  spark: 'm12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z',
  check: 'm5 12 4.2 4L19 6.5',
  linked: 'M10 13a5 5 0 0 0 7.1.1l2.4-2.4a5 5 0 0 0-7.1-7.1l-1.1 1.1M14 11a5 5 0 0 0-7.1-.1l-2.4 2.4a5 5 0 0 0 7.1 7.1l1.1-1.1',
  external: 'M14 5h5v5M19 5l-8 8M17 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm9 9.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37ZM17.5 6.5h.01',
  moon: 'M20 15.2A8 8 0 0 1 8.8 4 8 8 0 1 0 20 15.2Z',
  sun: 'M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
}

function Icon({ name, size = 20, stroke = 1.8 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  )
}

function mediaQueryMatches(query) {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia(query).matches
  } catch {
    return false
  }
}

function Link({ to, children, className, onClick, ...props }) {
  const handleClick = (event) => {
    if (onClick) onClick(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (to?.startsWith('#')) return
    const destination = new URL(to, window.location.href)
    if (destination.origin !== window.location.origin) return
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    const next = `${destination.pathname}${destination.search}${destination.hash}`
    if (next === current) return
    event.preventDefault()
    window.dispatchEvent(new CustomEvent(navigationRequestEvent, {
      detail: { href: destination.href },
    }))
  }
  return <a href={to} className={className} onClick={handleClick} {...props}>{children}</a>
}

function Eyebrow({ children }) {
  return <p className="eyebrow"><span></span>{children}</p>
}

function ButtonLink({ to, children, secondary = false, className = '' }) {
  return <Link to={to} className={`button ${secondary ? 'button--secondary' : ''} ${className}`}>{children}<Icon name="arrow" size={18} /></Link>
}

function SocialLink({ social, children, className = '', accessibleLabel = social.accessibleLabel }) {
  return <a href={social.url} className={className} target="_blank" rel="noopener noreferrer" aria-label={accessibleLabel}>{children}</a>
}

function Logo() {
  return <Link to="/" className="logo" aria-label="DevClub, página inicial"><span className="logo__mark"><i></i><i></i><i></i></span><span>Dev<span>Club</span></span></Link>
}

function ThemeToggle({ showLabel = false, className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const switchesToDark = theme === 'light'
  const label = switchesToDark ? 'Ativar tema escuro' : 'Ativar tema claro'
  return (
    <button
      type="button"
      className={`theme-toggle ${showLabel ? 'theme-toggle--labeled' : ''} ${className}`}
      aria-label={label}
      title={label}
      data-current-theme={theme}
      onClick={toggleTheme}
    >
      <Icon name={switchesToDark ? 'moon' : 'sun'} size={20} />
      {showLabel && <span>{label}</span>}
    </button>
  )
}

function Header({ path }) {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef(null)
  const toggleRef = useRef(null)
  useLayoutEffect(() => {
    if (!open) return undefined
    const first = dialogRef.current?.querySelector('a, button')
    first?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        flushSync(() => setOpen(false))
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])
  return (
    <header className="site-header">
      <div className="shell header__inner glass-surface glass-surface--dark">
        <Logo />
        <nav className="nav nav--desktop" aria-label="Navegação principal">
          {navigation.map((item) => <Link key={item.path} to={item.path} className={path === item.path ? 'is-active' : ''} aria-current={path === item.path ? 'page' : undefined}>{item.label}</Link>)}
        </nav>
        <div className="header__actions">
          <ThemeToggle className="theme-toggle--desktop" />
          {path !== '/contato' && <ButtonLink to="/contato" className="header__cta">Falar com a DevClub</ButtonLink>}
          <button ref={toggleRef} type="button" className="menu-toggle" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((value) => !value)}><Icon name={open ? 'close' : 'menu'} size={24} /></button>
        </div>
      </div>
      {open && <div className="mobile-menu glass-surface glass-surface--dark" id="mobile-menu" ref={dialogRef}>
        <nav aria-label="Navegação principal">
          {navigation.map((item, index) => <Link key={item.path} to={item.path} className="mobile-menu__link" aria-current={path === item.path ? 'page' : undefined}><span>0{index + 1}</span>{item.label}<Icon name="arrow" /></Link>)}
        </nav>
        <div className="mobile-menu__footer">
          <p>Uma presença digital começa por uma boa conversa.</p>
          <ThemeToggle showLabel className="theme-toggle--mobile" />
        </div>
      </div>}
    </header>
  )
}

function Footer({ path }) {
  const instagram = socialLinks.find((social) => social.id === 'instagram')
  return <footer className="site-footer">
    <div className="shell footer__top">
      <div><Logo /><p>{content.footer.copy}</p><SocialLink social={instagram} className="footer__social-link"><Icon name={instagram.icon} size={19} /><span>{instagram.label}</span></SocialLink></div>
      <nav aria-label="Links do rodapé"><p className="footer__label">Explorar</p>{navigation.map((item) => <Link key={item.path} to={item.path}>{item.label}</Link>)}</nav>
      <div><p className="footer__label">Próximo passo</p><p>{content.footer.contactNote}</p>{path !== '/contato' && <ButtonLink to="/contato" secondary>Iniciar conversa</ButtonLink>}</div>
    </div>
    <div className="shell footer__bottom"><p>© {new Date().getFullYear()} DevClub. Conteúdo em desenvolvimento.</p><p>Brasil <span></span> Tecnologia com intenção</p></div>
  </footer>
}

function AmbientField({ variant = 'light' }) {
  return <div className={`ambient ambient--${variant}`} aria-hidden="true"><i></i><i></i><i></i><b></b></div>
}

function OrbitalArtwork({ small = false }) {
  return <div className={`orbital-art ${small ? 'orbital-art--small' : ''}`} aria-hidden="true">
    <span className="orbital-art__halo orbital-art__halo--one"></span><span className="orbital-art__halo orbital-art__halo--two"></span><span className="orbital-art__halo orbital-art__halo--three"></span><span className="orbital-art__axis"></span><span className="orbital-art__core"><i></i></span><span className="orbital-art__satellite"></span>
  </div>
}

function Reveal({ children, className = '', delay = 0, as: Element = 'div' }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    if (!element || mediaQueryMatches('(prefers-reduced-motion: reduce)')) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { element.classList.add('is-revealed'); observer.unobserve(element) }
    }, { threshold: 0.12 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <Element ref={ref} className={`reveal ${className}`} style={{ '--delay': `${delay}ms` }}>{children}</Element>
}

function PageBanner({ kicker, title, description, label }) {
  return <section className="page-banner"><AmbientField variant="dark" /><div className="shell page-banner__grid"><Reveal><Eyebrow>{kicker}</Eyebrow><h1>{title}</h1></Reveal><Reveal delay={120} className="page-banner__description glass-surface glass-surface--dark"><p>{description}</p><span>{label}</span></Reveal><OrbitalArtwork small /></div></section>
}

function SectionHeading({ eyebrow, title, text, align = 'left' }) {
  return <div className={`section-heading section-heading--${align}`}><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{text && <p>{text}</p>}</div>
}

function SolutionIcon({ icon }) { return <span className="solution-icon"><Icon name={icon} /></span> }

function SolutionList({ compact = false }) {
  return <div className={`solution-list ${compact ? 'solution-list--compact' : ''}`}>{solutions.map((solution, index) => <Reveal key={solution.title} delay={index * 70} className="solution-item"><span className="solution-item__number">0{index + 1}</span><SolutionIcon icon={solution.icon} /><div><h3>{solution.title}</h3><p>{solution.description}</p></div><Link to="/solucoes" className="solution-item__link" aria-label={`Conheça ${solution.title}`}><Icon name="arrow" /></Link></Reveal>)}</div>
}

function Process({ short = false }) {
  const steps = short ? content.process.slice(0, 3) : content.process
  return <ol className={`process ${short ? 'process--short' : ''}`}>{steps.map((step, index) => <Reveal as="li" key={step.title} delay={index * 90} className="process__item"><span>0{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></Reveal>)}</ol>
}

function ProjectVisual({ tone = 0 }) {
  return <div className={`project-visual project-visual--${tone}`} aria-hidden="true"><span></span><i></i><b></b><em></em></div>
}

function ProjectCarousel() {
  const [active, setActive] = useState(0)
  const carouselId = useId()
  const project = projectCases[active]
  const change = (direction) => setActive((current) => (current + direction + projectCases.length) % projectCases.length)
  const onKeyDown = (event) => { if (event.key === 'ArrowRight') change(1); if (event.key === 'ArrowLeft') change(-1) }
  return <div className="project-carousel glass-surface glass-surface--dark" id={carouselId} role="region" aria-roledescription="carrossel" tabIndex="0" onKeyDown={onKeyDown} aria-label="Cenários de projeto">
    <div className="project-carousel__visual"><ProjectVisual tone={active} /><span className="project-carousel__tag">Cenário conceitual</span></div>
    <div className="project-carousel__copy"><p className="project-carousel__count">0{active + 1} <span>/ 0{projectCases.length}</span></p><h3>{project.title}</h3><p>{project.description}</p><ul>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul><p className="project-carousel__notice">{content.placeholderNotice}</p><div className="carousel-controls"><button type="button" onClick={() => change(-1)} aria-label="Cenário anterior"><Icon name="arrow" /></button><button type="button" onClick={() => change(1)} aria-label="Próximo cenário"><Icon name="arrow" /></button></div></div>
  </div>
}

function TeamCards({ limit }) {
  return <div className="team-grid">{teamPlaceholders.slice(0, limit).map((person, index) => <Reveal key={person.area} delay={index * 80} className="team-card glass-surface"><div className={`team-card__avatar team-card__avatar--${index + 1}`} aria-hidden="true"><span></span><i></i></div><p className="team-card__area">{person.area}</p><h3>{person.name}</h3><p>{person.description}</p><span className="team-card__placeholder">Perfil a confirmar</span></Reveal>)}</div>
}

function Home() {
  return <>
    <section className="hero"><AmbientField variant="hero" /><div className="shell hero__grid"><div className="hero__content"><Reveal><Eyebrow>Tecnologia que encontra forma</Eyebrow><h1>Produtos digitais com <em>clareza</em> para negócios em movimento.</h1></Reveal><Reveal delay={150}><p className="hero__text">A DevClub é uma parceira de tecnologia para desenhar, construir e evoluir experiências digitais que têm propósito.</p><div className="hero__actions"><ButtonLink to="/contato">Começar um projeto</ButtonLink><ButtonLink to="/solucoes" secondary>Explorar soluções</ButtonLink></div></Reveal></div><Reveal delay={100} className="hero__art"><OrbitalArtwork /><div className="hero__caption"><span></span>Estratégia + design + engenharia</div></Reveal></div><div className="shell hero__baseline"><p>Construindo com atenção ao que importa.</p><a href="#introducao">Rolar para descobrir <Icon name="arrow" size={17} /></a></div></section>
    <main id="conteudo">
      <section className="intro section" id="introducao"><div className="shell intro__grid"><Reveal><Eyebrow>Um clube para quem constrói</Eyebrow></Reveal><Reveal delay={100}><p className="display-copy">Tecnologia não precisa ser distante. Ela pode ser uma ferramenta <strong>concreta, próxima e bem pensada</strong> para fazer ideias avançarem.</p><Link className="text-link" to="/sobre">Conheça o nosso jeito <Icon name="arrow" size={17} /></Link></Reveal></div></section>
      <section className="solutions-section section section--muted"><div className="shell"><Reveal><SectionHeading eyebrow="Onde podemos somar" title="Da primeira pergunta à próxima versão." text="Escolhemos a combinação certa de estratégia, design e desenvolvimento para cada contexto." /></Reveal><SolutionList /></div></section>
      <section className="editorial section"><div className="shell editorial__grid"><Reveal className="editorial__art"><div className="grid-art" aria-hidden="true"><span className="grid-art__card grid-art__card--one"><i></i><b></b></span><span className="grid-art__card grid-art__card--two"><i></i></span><span className="grid-art__line"></span></div></Reveal><Reveal delay={100} className="editorial__copy"><Eyebrow>Menos ruído, mais direção</Eyebrow><h2>A evolução digital pede uma conversa contínua.</h2><p>Não entregamos uma interface e desaparecemos. Organizamos decisões, priorizamos o que gera avanço e criamos uma base que pode acompanhar o seu negócio.</p><ul className="check-list"><li><Icon name="check" />Visão compartilhada antes de escrever código.</li><li><Icon name="check" />Ritmo de trabalho que torna o progresso visível.</li><li><Icon name="check" />Soluções feitas para ganhar vida fora da apresentação.</li></ul><ButtonLink to="/sobre" secondary>Sobre a DevClub</ButtonLink></Reveal></div></section>
      <section className="process-section section section--dark"><AmbientField variant="dark" /><div className="shell"><Reveal><SectionHeading eyebrow="Nosso compasso" title="Um processo aberto por natureza." text="A metodologia se adapta ao desafio, mas o alinhamento é sempre o ponto de partida." /></Reveal><Process /><Reveal><div className="process-section__foot"><p>Tem uma questão que ainda não cabe em uma planilha?</p><ButtonLink to="/contato" secondary>Vamos organizar</ButtonLink></div></Reveal></div></section>
      <section className="culture section"><div className="shell culture__grid"><Reveal className="culture__copy"><Eyebrow>Cultura em construção</Eyebrow><h2>Curiosidade é o nosso ponto de encontro.</h2><p>Reunimos diferentes especialidades em torno de problemas reais. O que nos conecta é vontade de fazer perguntas melhores — e a disciplina para transformar resposta em produto.</p><Link className="text-link" to="/equipe">Ver a cultura em prática <Icon name="arrow" size={17} /></Link></Reveal><Reveal delay={120} className="culture__scene"><div className="culture__shape culture__shape--yellow"></div><div className="culture__shape culture__shape--green"></div><div className="culture__stamp">feito<br />em<br />conjunto</div></Reveal></div></section>
      <section className="projects-section section section--muted"><div className="shell"><Reveal><SectionHeading eyebrow="Possibilidades em foco" title="Cada desafio pede uma composição própria." text="Estes cenários mostram tipos de trabalho que a DevClub pode construir. Cases reais serão publicados quando houver autorização." /></Reveal><Reveal delay={100}><ProjectCarousel /></Reveal></div></section>
      <section className="team-preview section"><div className="shell"><Reveal><div className="split-heading"><SectionHeading eyebrow="Pessoas e prática" title="Especialidades que se aproximam." /><Link className="text-link" to="/equipe">Conhecer a equipe <Icon name="arrow" size={17} /></Link></div></Reveal><TeamCards limit={3} /></div></section>
      <CtaSection />
    </main>
  </>
}

function CtaSection() { return <section className="cta-section"><AmbientField variant="lime" /><div className="shell cta-section__inner"><Reveal><Eyebrow>Seu próximo capítulo</Eyebrow><h2>Uma boa ideia merece um caminho à altura.</h2><p>Conte, no seu ritmo, o que você quer tornar possível.</p><ButtonLink to="/contato" secondary>Iniciar conversa</ButtonLink></Reveal><Reveal delay={120}><div className="cta-section__symbol" aria-hidden="true"><span></span><span></span><span></span></div></Reveal></div></section> }

function About() { return <main id="conteudo"><PageBanner kicker="Sobre a DevClub" title="Tecnologia feita para acompanhar o que muda." description="Somos uma empresa de tecnologia em construção de identidade, reunindo estratégia, design e engenharia para dar forma a produtos digitais úteis." label="Manifesto em desenvolvimento" /><section className="section about-intro"><div className="shell about-intro__grid"><Reveal><p className="display-copy">A DevClub nasce da crença de que o digital fica mais potente quando diferentes perspectivas se encontram no mesmo problema.</p></Reveal><Reveal delay={100}><p>Esta é uma versão institucional inicial. A história, marcos e informações oficiais da empresa serão incorporados aqui à medida que forem validados pela equipe DevClub.</p><div className="annotation"><Icon name="spark" /><p>Espaço reservado para a trajetória e os princípios oficiais da empresa.</p></div></Reveal></div></section><section className="section section--muted"><div className="shell"><Reveal><SectionHeading eyebrow="O que orienta a prática" title="Princípios para construir junto." /></Reveal><div className="principles">{content.principles.map((principle, index) => <Reveal key={principle.title} delay={index * 80} className="principle"><span>0{index + 1}</span><h3>{principle.title}</h3><p>{principle.text}</p></Reveal>)}</div></div></section><section className="section about-process"><div className="shell about-process__grid"><Reveal className="about-process__visual"><OrbitalArtwork small /></Reveal><Reveal delay={120}><SectionHeading eyebrow="Como pensamos" title="A forma segue o contexto." text="Não aplicamos uma fórmula pronta. Investigamos o cenário, criamos hipóteses e escolhemos o caminho que faz sentido para a etapa em que o negócio está." /><ButtonLink to="/solucoes" secondary>Ver soluções</ButtonLink></Reveal></div></section><CtaSection /></main> }

function Solutions() { return <main id="conteudo"><PageBanner kicker="Soluções" title="Capacidades para tirar o digital do modo improviso." description="Da visão de produto à entrega técnica, entramos onde uma decisão bem construída pode mudar o próximo passo." label="Escopo a ser definido em conversa" /><section className="section solution-page"><div className="shell"><Reveal><SectionHeading eyebrow="Frentes de trabalho" title="Uma base inteira, sem excesso." text="As frentes podem ser combinadas conforme o momento do produto e a composição do time." /></Reveal><SolutionList /></div></section><section className="section section--dark solution-stages"><AmbientField variant="dark" /><div className="shell"><Reveal><SectionHeading eyebrow="Do problema ao produto" title="Presença em cada decisão importante." /></Reveal><Process /></div></section><section className="section scope-section"><div className="shell scope-section__grid"><Reveal><Eyebrow>Construído para evoluir</Eyebrow><h2>Não é só sobre lançar.</h2></Reveal><Reveal delay={100}><p>Uma solução bem resolvida precisa facilitar a próxima escolha, não criar uma dependência. Por isso, cuidamos da arquitetura, das interfaces e das conversas que permitem evolução sustentável.</p><ul className="check-list"><li><Icon name="check" />Estrutura pensada para manutenção.</li><li><Icon name="check" />Interfaces que sustentam novos caminhos.</li><li><Icon name="check" />Documentação e contexto compartilhado.</li></ul><ButtonLink to="/contato">Descrever um desafio</ButtonLink></Reveal></div></section></main> }

function Team() { return <main id="conteudo"><PageBanner kicker="Equipe & cultura" title="A melhor tecnologia nasce entre pessoas." description="A DevClub valoriza repertórios diversos, conversas francas e o espaço para aprender enquanto se constrói." label="Perfis oficiais a confirmar" /><section className="section team-intro"><div className="shell"><Reveal><SectionHeading eyebrow="Uma equipe em composição" title="Disciplina individual, visão compartilhada." text="Os perfis abaixo são marcadores de estrutura. Nomes, funções e imagens oficiais serão incluídos quando fornecidos pela DevClub." /></Reveal><TeamCards limit={4} /></div></section><section className="section culture-principles section--muted"><div className="shell culture-principles__grid"><Reveal className="culture-principles__art"><div className="word-orbit" aria-hidden="true"><span>perguntar</span><span>compartilhar</span><span>experimentar</span><span>aprender</span><i></i></div></Reveal><Reveal delay={100}><Eyebrow>Como trabalhamos</Eyebrow><h2>Um clube é uma prática de pertencimento.</h2><p>Fazemos espaço para especialidades, desacordos produtivos e ideias ainda em rascunho. Esse é o tipo de cultura que queremos tornar visível aqui.</p><div className="annotation"><Icon name="people" /><p>Conteúdo de cultura em elaboração com a equipe DevClub.</p></div></Reveal></div></section><CtaSection /></main> }

function Projects() { return <main id="conteudo"><PageBanner kicker="Projetos" title="Problemas reais pedem soluções com personalidade." description="Este espaço está pronto para receber estudos de caso, processos e resultados autorizados pela DevClub." label="Cases oficiais em breve" /><section className="section project-list-section"><div className="shell"><Reveal><SectionHeading eyebrow="Cenários de atuação" title="Enquanto os cases chegam, mostramos o tipo de pergunta que nos move." text="Os exemplos abaixo são conceituais e não representam clientes, produtos ou resultados reais." /></Reveal><div className="project-list">{projectCases.map((project, index) => <Reveal key={project.title} delay={index * 100} className="project-list__item"><ProjectVisual tone={index} /><div><span>0{index + 1} / cenário conceitual</span><h2>{project.title}</h2><p>{project.description}</p><ul>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></div></Reveal>)}</div></div></section><section className="section projects-note section--dark"><div className="shell"><Reveal><p className="display-copy">O próximo case pode começar com uma conversa sobre aquilo que ainda parece difícil de explicar.</p><ButtonLink to="/contato" secondary>Falar sobre um projeto</ButtonLink></Reveal></div></section></main> }

function Contact() {
  const formAvailable = Boolean(contactEndpoint)
  const instagram = socialLinks.find((social) => social.id === 'instagram')
  return <main id="conteudo"><PageBanner kicker="Contato" title="Vamos dar contexto ao que vem depois." description={formAvailable ? 'Use este espaço para compartilhar o que está acontecendo. A mensagem será confirmada somente depois da resposta do canal configurado.' : 'Preencha o formulário para organizar sua mensagem. Enquanto o envio direto está em configuração, você poderá copiar o texto ou falar com a DevClub pelo Instagram.'} label={formAvailable ? 'Envio direto disponível' : 'Formulário disponível · envio direto em configuração'} /><section className="section contact-section"><div className="shell contact-grid"><Reveal className="contact-intro"><Eyebrow>Um bom começo</Eyebrow><h2>Não precisa ter todas as respostas agora.</h2><p>Algumas linhas já ajudam a criar um ponto de partida. Conte o que está em movimento, onde existe uma dúvida e o que você espera tornar mais claro.</p><div className="contact-instagram"><p>Prefere começar por uma rede oficial?</p><SocialLink social={instagram} accessibleLabel="Abrir o Instagram da DevClub (abre em nova aba)"><Icon name={instagram.icon} size={20} /><span>Abrir {instagram.label}</span><Icon name="external" size={17} /></SocialLink></div></Reveal><Reveal delay={100}><ContactForm endpoint={contactEndpoint} instagram={instagram} /></Reveal></div></section></main>
}

function NotFound() { return <main id="conteudo" className="not-found"><AmbientField variant="dark" /><div className="shell"><p className="not-found__code">404</p><Eyebrow>Essa rota ainda não existe</Eyebrow><h1>Parece que esta página saiu da órbita.</h1><p>Vamos voltar para um ponto conhecido e encontrar o que você procura.</p><ButtonLink to="/">Voltar ao início</ButtonLink></div></main> }

function CustomCursor() {
  const ref = useRef(null)
  useEffect(() => {
    const canUse = mediaQueryMatches('(pointer: fine)') && !mediaQueryMatches('(prefers-reduced-motion: reduce)')
    if (!canUse) return undefined
    const cursor = ref.current
    const move = (event) => { cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`; cursor.classList.add('is-visible') }
    const over = (event) => cursor.classList.toggle('is-link', Boolean(event.target.closest('a, button, input, select, textarea')))
    window.addEventListener('pointermove', move); document.addEventListener('pointerover', over)
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over) }
  }, [])
  return <span className="custom-cursor" ref={ref} aria-hidden="true"><i></i></span>
}

function App() {
  const {
    path,
    pendingPath,
    transitionState,
    transitionVersion,
    focusVersion,
    shouldFocus,
  } = useRouteTransition()
  const pages = { '/': Home, '/sobre': About, '/solucoes': Solutions, '/equipe': Team, '/projetos': Projects, '/contato': Contact }
  const Page = pages[path] || NotFound
  const meta = content.meta[path] || content.meta.notFound
  useEffect(() => { document.title = meta.title; document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description) }, [meta])
  useLayoutEffect(() => {
    if (!shouldFocus) return undefined
    const target = document.querySelector('.page-transition h1')
      || document.querySelector('.page-transition main')
    if (!target) return undefined
    target.setAttribute('tabindex', '-1')
    target.classList.add('route-focus-target')
    window.scrollTo({ top: 0, behavior: 'auto' })
    target.focus({ preventScroll: true })
    target.addEventListener('blur', () => {
      target.removeAttribute('tabindex')
      target.classList.remove('route-focus-target')
    }, { once: true })
    return undefined
  }, [focusVersion, path, shouldFocus])
  return <><LivingCoreExperience path={path} pendingPath={pendingPath} transitionState={transitionState} transitionVersion={transitionVersion} /><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><CustomCursor /><Header key={`header-${path}`} path={path} /><div className="page-transition" key={`page-${path}`} data-page-path={path}><Page /></div><Footer path={path} /></>
}

export default App
