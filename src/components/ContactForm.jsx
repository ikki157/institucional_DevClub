import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

const initialValues = { name: '', email: '', phone: '', topic: '', message: '' }
const topicOptions = [
  { value: 'produto', label: 'Estratégia ou desenvolvimento de produto' },
  { value: 'experiencia', label: 'Experiência digital ou design' },
  { value: 'engenharia', label: 'Engenharia, aplicação ou integração' },
  { value: 'time', label: 'Apoio para uma necessidade do time' },
  { value: 'outro', label: 'Outro ponto de partida' },
]
const topicLabels = Object.fromEntries(topicOptions.map((option) => [option.value, option.label]))

function ErrorIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></svg>
}

function validateField(name, value) {
  const trimmedValue = value.trim()
  if (name === 'name') {
    if (!trimmedValue) return 'Informe seu nome.'
    if (trimmedValue.length > 100) return 'Use no máximo 100 caracteres no nome.'
  }
  if (name === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) return 'Digite um e-mail válido, como nome@empresa.com.'
    if (trimmedValue.length > 254) return 'Use um e-mail com no máximo 254 caracteres.'
  }
  if (name === 'phone' && trimmedValue && !/^(?:\+55\s?)?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}$/.test(trimmedValue)) {
    return 'Informe um telefone com DDD.'
  }
  if (name === 'topic' && !topicLabels[value]) return 'Selecione um assunto.'
  if (name === 'message') {
    if (trimmedValue.length < 20) return 'Escreva uma mensagem com pelo menos 20 caracteres.'
    if (trimmedValue.length > 2000) return 'Use no máximo 2.000 caracteres na mensagem.'
  }
  return ''
}

function validateForm(values) {
  return Object.fromEntries(Object.keys(initialValues).map((field) => [field, validateField(field, values[field])]))
}

function normalizePayload(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    topic: values.topic,
    message: values.message.trim(),
  }
}

function formatMessage(values) {
  const payload = normalizePayload(values)
  return [
    'Olá, DevClub!',
    '',
    `Nome: ${payload.name}`,
    `E-mail: ${payload.email}`,
    `Telefone: ${payload.phone || 'Não informado'}`,
    `Assunto: ${topicLabels[payload.topic]}`,
    '',
    'Mensagem:',
    payload.message,
  ].join('\n')
}

function FieldError({ id, message }) {
  if (!message) return null
  return <small id={id} className="field-error" role="alert"><ErrorIcon />{message}</small>
}

function TextField({ label, optional = false, error, onBlur, onChange, ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  return <label className="field">
    <span>{label}{optional ? <em>Opcional</em> : <b>Obrigatório</b>}</span>
    <input
      id={id}
      {...props}
      required={!optional}
      onBlur={onBlur}
      onChange={onChange}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
    />
    <FieldError id={errorId} message={error} />
  </label>
}

export function ContactForm({ endpoint, instagram }) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState('idle')
  const [formError, setFormError] = useState('')
  const [preparedMessage, setPreparedMessage] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const formRef = useRef(null)
  const summaryRef = useRef(null)
  const preparedTextRef = useRef(null)
  const submitLockRef = useRef(false)
  const hasEndpoint = Boolean(endpoint)
  const isLoading = status === 'loading'
  const showError = (field) => (submitted || touched[field]) ? errors[field] : ''

  const update = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (submitted || touched[name]) setErrors((current) => ({ ...current, [name]: validateField(name, value) }))
    if (status === 'error' || status === 'prepared') setStatus('idle')
    if (formError) setFormError('')
    if (preparedMessage) setPreparedMessage('')
    if (copyStatus) setCopyStatus('')
  }

  const blur = (event) => {
    const { name, value } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
    setErrors((current) => ({ ...current, [name]: validateField(name, value) }))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (isLoading || submitLockRef.current) return
    const nextErrors = validateForm(values)
    const hasErrors = Object.values(nextErrors).some(Boolean)
    if (hasErrors) {
      flushSync(() => {
        setSubmitted(true)
        setErrors(nextErrors)
        setFormError('')
        setCopyStatus('')
      })
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setSubmitted(true)
    setErrors(nextErrors)
    setFormError('')
    setCopyStatus('')

    if (!hasEndpoint) {
      setPreparedMessage(formatMessage(values))
      setStatus('prepared')
      return
    }

    submitLockRef.current = true
    setStatus('loading')
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(normalizePayload(values)),
        signal: controller.signal,
      })
      if (!response.ok) throw new Error('Contact request failed')
      setStatus('success')
    } catch {
      setStatus('error')
      setFormError('Não foi possível enviar sua mensagem. Seus dados foram mantidos; tente novamente.')
      window.requestAnimationFrame(() => summaryRef.current?.focus())
    } finally {
      window.clearTimeout(timeoutId)
      submitLockRef.current = false
    }
  }

  const copyPreparedMessage = async () => {
    if (!preparedMessage) return
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(preparedMessage)
      setCopyStatus('Mensagem copiada. Agora você pode colá-la no canal que preferir.')
    } catch {
      const textArea = preparedTextRef.current
      textArea?.focus()
      textArea?.select()
      const copied = textArea ? document.execCommand('copy') : false
      setCopyStatus(copied
        ? 'Mensagem copiada. Agora você pode colá-la no canal que preferir.'
        : 'Não foi possível copiar automaticamente. Selecione o texto e use o comando de copiar do seu dispositivo.')
    }
  }

  if (status === 'success') {
    return <div className="contact-success glass-surface" role="status" aria-live="polite"><span aria-hidden="true">✓</span><h2>Mensagem recebida.</h2><p>Obrigado por compartilhar o contexto. A DevClub responderá pelo canal informado.</p></div>
  }

  const invalidFields = Object.values(errors).filter(Boolean).length
  return <div className="contact-form-shell">
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="contact-form glass-surface"
      aria-describedby={formError || (submitted && invalidFields) ? 'form-summary' : 'contact-form-mode'}
    >
      <div id="contact-form-mode" className="contact-mode-note">
        <strong>{hasEndpoint ? 'Envio direto disponível' : 'Envio direto em configuração'}</strong>
        <p>{hasEndpoint
          ? 'Sua mensagem só será confirmada depois que o canal da DevClub responder.'
          : 'Preencha os campos para preparar uma mensagem. Nada será enviado automaticamente.'}</p>
      </div>
      {(formError || (submitted && invalidFields > 0)) && <div ref={summaryRef} id="form-summary" className="form-summary" tabIndex="-1" role="alert"><ErrorIcon /><div><strong>{formError ? 'Não foi possível enviar' : 'Revise os campos destacados antes de continuar.'}</strong><p>{formError || 'Corrija as informações indicadas abaixo e tente novamente.'}</p></div></div>}
      <TextField label="Nome" name="name" value={values.name} onChange={update} onBlur={blur} error={showError('name')} autoComplete="name" maxLength="100" />
      <div className="form-row">
        <TextField label="E-mail" type="email" name="email" value={values.email} onChange={update} onBlur={blur} error={showError('email')} autoComplete="email" inputMode="email" maxLength="254" placeholder="nome@empresa.com" />
        <TextField label="Telefone com DDD" optional type="tel" name="phone" value={values.phone} onChange={update} onBlur={blur} error={showError('phone')} autoComplete="tel" inputMode="tel" maxLength="30" placeholder="(00) 00000-0000" />
      </div>
      <label className="field">
        <span>Assunto ou serviço de interesse<b>Obrigatório</b></span>
        <select name="topic" required value={values.topic} onChange={update} onBlur={blur} aria-invalid={Boolean(showError('topic'))} aria-describedby={showError('topic') ? 'topic-error' : undefined}>
          <option value="">Escolha uma opção</option>
          {topicOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <FieldError id="topic-error" message={showError('topic')} />
      </label>
      <label className="field">
        <span>Mensagem<b>Obrigatório</b></span>
        <textarea name="message" required rows="6" value={values.message} onChange={update} onBlur={blur} aria-invalid={Boolean(showError('message'))} aria-describedby={showError('message') ? 'message-error' : undefined} maxLength="2000" placeholder="Compartilhe o contexto, o objetivo ou a pergunta que está na mesa."></textarea>
        <FieldError id="message-error" message={showError('message')} />
      </label>
      <div className="form-submit">
        <button type="submit" className="button" disabled={isLoading}>
          {isLoading ? 'Enviando mensagem…' : hasEndpoint ? 'Enviar mensagem' : 'Preparar mensagem'}
          {!isLoading && <span aria-hidden="true">→</span>}
        </button>
        <p>{isLoading
          ? 'A mensagem está sendo enviada. Aguarde.'
          : hasEndpoint
            ? 'Se houver uma falha de envio, seus dados continuarão preenchidos.'
            : 'Você poderá revisar e copiar a mensagem antes de escolher um canal.'}</p>
      </div>
    </form>

    {preparedMessage && <section className="contact-prepared glass-surface" aria-labelledby="prepared-title">
      <p className="contact-prepared__status" role="status" aria-live="polite">Mensagem preparada — ainda não enviada</p>
      <h3 id="prepared-title">Seu texto está pronto para copiar.</h3>
      <p>Revise abaixo e copie a mensagem. O envio direto pelo site continua em configuração.</p>
      <textarea ref={preparedTextRef} className="contact-prepared__message" readOnly rows="10" value={preparedMessage} aria-label="Mensagem preparada para copiar" />
      <div className="contact-prepared__actions">
        <button type="button" className="button" onClick={copyPreparedMessage}>Copiar mensagem</button>
        <a href={instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Falar com a DevClub no Instagram (abre em nova aba)">
          Falar com a DevClub no Instagram <span aria-hidden="true">↗</span>
        </a>
      </div>
      <p className="contact-copy-status" role="status" aria-live="polite">{copyStatus}</p>
    </section>}
  </div>
}
