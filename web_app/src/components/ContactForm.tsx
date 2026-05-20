import { useState, type FormEvent } from 'react'
import { formspreeEndpoint, site } from '../site.config'

type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'mailto'

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)

    if (!formspreeEndpoint) {
      if (!site.email) {
        setStatus('error')
        return
      }

      const name = String(data.get('name') ?? '')
      const subject = encodeURIComponent(`Enquiry from ${name}`)
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${data.get('email')}\n\n${data.get('message')}`,
      )
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
      setStatus('mailto')
      return
    }

    setStatus('submitting')

    try {
      const response = await fetch(formspreeEndpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) throw new Error('Submit failed')

      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          disabled={status === 'submitting'}
        />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={status === 'submitting'}
        />
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          disabled={status === 'submitting'}
        />
      </div>
      <button
        type="submit"
        className="btn btn--primary btn--full"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending…' : 'Send message'}
      </button>
      {status === 'success' && (
        <p className="form-feedback form-feedback--success" role="status">
          Thanks — your message is on its way.
        </p>
      )}
      {status === 'mailto' && (
        <p className="form-feedback form-feedback--success" role="status">
          Your email app should open — send the message from there.
        </p>
      )}
      {status === 'error' && (
        <p className="form-feedback form-feedback--error" role="alert">
          {site.email ? (
            <>
              Something went wrong. Please email{' '}
              <a href={`mailto:${site.email}`}>{site.email}</a> directly.
            </>
          ) : (
            <>Something went wrong. Please try again later.</>
          )}
        </p>
      )}
    </form>
  )
}
