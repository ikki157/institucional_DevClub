// Conteúdo institucional provisório. Substitua os textos, nomes e informações
// marcadas como pendentes quando os dados oficiais da DevClub estiverem disponíveis.
export const navigation = [
  { label: 'Sobre', path: '/sobre' }, { label: 'Soluções', path: '/solucoes' }, { label: 'Equipe', path: '/equipe' }, { label: 'Projetos', path: '/projetos' },
]

export const socialLinks = [
  {
    id: 'instagram',
    label: '@devclubescola',
    accessibleLabel: 'Instagram da DevClub',
    url: 'https://www.instagram.com/devclubescola/',
    icon: 'instagram',
  },
]

export const solutions = [
  { title: 'Estratégia de produto', description: 'Investigação, recorte de prioridades e uma visão compartilhada antes de partir para a solução.', icon: 'compass' },
  { title: 'Experiências digitais', description: 'Jornadas, interfaces e sistemas de design que tornam o complexo mais simples de usar.', icon: 'layers' },
  { title: 'Engenharia de produto', description: 'Aplicações robustas, integrações e fundamentos técnicos pensados para continuar evoluindo.', icon: 'code' },
]

export const projectCases = [
  { title: 'Uma plataforma que organiza o próximo passo.', description: 'Quando informação, pessoas e decisões precisam se encontrar em um mesmo lugar.', tags: ['Produto digital', 'Experiência', 'Integrações'] },
  { title: 'Um serviço que cabe na rotina de quem usa.', description: 'Quando uma operação precisa transformar etapas dispersas em uma jornada mais clara.', tags: ['Serviços', 'Interface', 'Operação'] },
  { title: 'Uma presença que sustenta uma nova fase.', description: 'Quando a identidade de um negócio precisa ganhar forma em seu ponto de contato digital.', tags: ['Marca', 'Website', 'Conteúdo'] },
]

export const teamPlaceholders = [
  { area: 'Estratégia', name: 'Liderança em definição', description: 'Quem ajuda a criar foco para as perguntas que importam.' },
  { area: 'Design', name: 'Liderança em definição', description: 'Quem transforma intenção em experiências claras e desejáveis.' },
  { area: 'Tecnologia', name: 'Liderança em definição', description: 'Quem constrói sistemas confiáveis para o que vem a seguir.' },
  { area: 'Operação', name: 'Liderança em definição', description: 'Quem mantém o ritmo, o contexto e as pontas conectadas.' },
]

export const content = {
  placeholderNotice: 'Exemplo conceitual — não representa cliente ou projeto real.',
  footer: { copy: 'Tecnologia e produtos digitais feitos em colaboração.', contactNote: 'Tem algo em construção? Compartilhe o contexto com a DevClub.' },
  process: [
    { title: 'Escutar o contexto', text: 'Começamos pelas pessoas, pelos objetivos e pelos limites que tornam o desafio único.' },
    { title: 'Criar direção', text: 'Transformamos observações em decisões que dão forma a uma rota possível.' },
    { title: 'Construir com cadência', text: 'Design e engenharia trabalham próximos para tornar o progresso concreto.' },
    { title: 'Evoluir com intenção', text: 'Aprendemos com o uso e mantemos a solução pronta para o próximo movimento.' },
  ],
  principles: [
    { title: 'Contexto antes de resposta', text: 'Perguntas bem formuladas evitam soluções apressadas.' },
    { title: 'Clareza é uma escolha', text: 'Tornamos decisões, interfaces e processos mais fáceis de entender.' },
    { title: 'Construção compartilhada', text: 'Os melhores resultados aparecem quando conhecimento circula.' },
  ],
  meta: {
    '/': { title: 'DevClub — Tecnologia e produtos digitais', description: 'DevClub: estratégia, design e engenharia para produtos digitais com propósito.' },
    '/sobre': { title: 'Sobre a DevClub — Tecnologia com intenção', description: 'Conheça a visão institucional e os princípios que orientam a DevClub.' },
    '/solucoes': { title: 'Soluções — DevClub', description: 'Estratégia, experiências digitais e engenharia de produto na DevClub.' },
    '/equipe': { title: 'Equipe e cultura — DevClub', description: 'A cultura e as especialidades que compõem a DevClub.' },
    '/projetos': { title: 'Projetos — DevClub', description: 'Cenários conceituais e futuros estudos de caso da DevClub.' },
    '/contato': { title: 'Contato — DevClub', description: 'Compartilhe o contexto do seu próximo desafio com a DevClub.' },
    notFound: { title: 'Página não encontrada — DevClub', description: 'A página solicitada não foi encontrada.' },
  },
}
