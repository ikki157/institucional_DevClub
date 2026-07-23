// Configure um endpoint HTTPS oficial antes de expor o formulário ao público.
// Exemplo: VITE_CONTACT_ENDPOINT=https://api.exemplo.com/contato
const configuredEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim() ?? ''
const isSecureEndpoint = configuredEndpoint.startsWith('https://')
const isLocalDevelopmentEndpoint = import.meta.env.DEV && /^http:\/\/(localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/.test(configuredEndpoint)

export const contactEndpoint = isSecureEndpoint || isLocalDevelopmentEndpoint ? configuredEndpoint : ''
