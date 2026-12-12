export const site = {
  name: 'Miguel Olave',
  handle: 'molavec',
  role: 'Fullstack Developer',
  tagline: 'Vue / Nuxt · TypeScript · Node.js',
  bio: 'Construyo productos SaaS y herramientas con IA desde Chile. Escribo sobre lo que voy aprendiendo: arquitectura frontend, integraciones MCP, agentes y CMS headless.',
  location: 'Chile',
  focus: ['Integraciones IA (MCP, agentes)', 'Plataformas SaaS', 'Nuxt + WordPress headless'],
  stack: ['Vue', 'Nuxt', 'TypeScript', 'Node.js', 'Tailwind', 'PostgreSQL', 'Docker', 'PHP'],
  links: {
    github: 'https://github.com/molavec',
    linkedin: 'https://linkedin.com/in/molavec',
    email: 'mailto:molavec@gmail.com',
  },
  projects: [
    { name: 'Clente CRM', url: 'https://molavec.github.io/clente-crm/', description: 'CRM open source y autoalojado para pymes: tablero Kanban, listas con vistas guardadas y agentes IA vía MCP.', stack: ['Nuxt', 'PostgreSQL'] },
    { name: 'mcp-api-client', url: 'https://github.com/molavec/mcp-api-client', description: 'Servidor MCP que convierte una API REST en herramientas para IA desde un YAML.', stack: ['TypeScript', 'MCP'] },
    { name: 'Teamspaces', url: 'https://teamspaces.online', description: 'Plataforma SaaS para gestionar espacios de trabajo.', stack: ['Vue', 'Nuxt'] },
    { name: 'Queonda.ART', url: 'https://queonda.art', description: 'Agencia de marketing digital y desarrollo web.', stack: ['Vue', 'WordPress'] },
  ],
}

export function usePosts(limit?: number) {
  return useAsyncData(`posts-${limit ?? 'all'}`, () => {
    let q = queryCollection('blog').where('draft', '=', false).order('date', 'DESC')
    if (limit) q = q.limit(limit)
    return q.all()
  })
}

export function formatDate(date: string) {
  return new Date(date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CL', { year: 'numeric', month: 'short', day: 'numeric' })
}
