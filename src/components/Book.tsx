import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from 'react'
import { motion } from 'framer-motion'
import { contact, socials } from '../data/contact'
import { useMotionProfile } from '../hooks/useMotionProfile'
import { trackGa4Event } from '../lib/ga4'
import { BrandMark } from './BrandMark'
import { Press } from './Press'
import './Book.css'

type Topic = 'bookings' | 'press' | 'partnerships' | 'other'

type FormState = {
  name: string
  email: string
  topic: Topic
  message: string
  website: string
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

const topics: { value: Topic; label: string }[] = [
  { value: 'bookings', label: 'Bookings' },
  { value: 'press', label: 'Press' },
  { value: 'partnerships', label: 'Partnerships' },
  { value: 'other', label: 'Other' },
]

const topicSubject = (topic: Topic) => {
  switch (topic) {
    case 'bookings':
      return 'Bookings'
    case 'press':
      return 'Press'
    case 'partnerships':
      return 'Partnerships'
    case 'other':
      return 'Other'
    default: {
      const _exhaustive: never = topic
      return _exhaustive
    }
  }
}

const formEndpointForTopic = (topic: Topic) =>
  topic === 'partnerships'
    ? contact.partnershipsFormEndpoint
    : contact.formEndpoint

const initialForm: FormState = {
  name: '',
  email: '',
  topic: 'bookings',
  message: '',
  website: '',
}

const easeOut = [0.22, 1, 0.36, 1] as const

function ContactForm({
  form,
  setForm,
  status,
  onSubmit,
}: {
  form: FormState
  setForm: Dispatch<SetStateAction<FormState>>
  status: SubmitStatus
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <form className="book__form" onSubmit={onSubmit}>
      <input
        className="book__honey"
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={(event) =>
          setForm((current) => ({
            ...current,
            website: event.target.value,
          }))
        }
        aria-hidden="true"
      />

      <label className="book__field">
        <span>Name</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
          value={form.name}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              name: event.target.value,
            }))
          }
        />
      </label>

      <label className="book__field">
        <span>Email</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              email: event.target.value,
            }))
          }
        />
      </label>

      <label className="book__field book__field--topic">
        <span>Topic</span>
        <select
          name="topic"
          required
          value={form.topic}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              topic: event.target.value as Topic,
            }))
          }
        >
          {topics.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </select>
      </label>

      <label className="book__field book__field--message">
        <span>Message</span>
        <textarea
          name="message"
          rows={2}
          required
          value={form.message}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              message: event.target.value,
            }))
          }
        />
      </label>

      <button
        type="submit"
        className="book__submit"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending…' : 'Send message'}
      </button>

      {status === 'success' && (
        <p className="book__form-note" role="status">
          Message sent.
        </p>
      )}
      {status === 'error' && (
        <p className="book__form-note book__form-note--error" role="alert">
          Couldn’t send. Email {contact.email} or {contact.partnershipsEmail}{' '}
          directly, or try again.
        </p>
      )}
    </form>
  )
}

function BookStatic({
  form,
  setForm,
  status,
  onSubmit,
}: {
  form: FormState
  setForm: Dispatch<SetStateAction<FormState>>
  status: SubmitStatus
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <section className="book">
      <div className="book__panel" id="contact">
        <p className="section-label">05 · Bookings</p>
        <h2 className="book__title">Contact us</h2>
        <p className="book__lede">For bookings, press and partnerships.</p>

        <div className="book__sheet">
          <div className="book__aside">
            <p className="book__aside-label">Bookings</p>
            <a
              className="book__aside-mail"
              href={`mailto:${contact.email}`}
              onClick={() =>
                trackGa4Event('email_click', { email_type: 'bookings' })
              }
            >
              {contact.email}
            </a>
            <p className="book__aside-label book__aside-label--follow">
              Partnerships
            </p>
            <a
              className="book__aside-mail"
              href={`mailto:${contact.partnershipsEmail}`}
              onClick={() =>
                trackGa4Event('email_click', { email_type: 'partnerships' })
              }
            >
              {contact.partnershipsEmail}
            </a>
          </div>

          <ContactForm
            form={form}
            setForm={setForm}
            status={status}
            onSubmit={onSubmit}
          />
        </div>
      </div>

      <Press />

      <footer className="footer" id="socials">
        <div className="footer__socials">
          <p className="section-label">07 · Socials</p>
          <h2 className="section-title footer__title">Stay connected.</h2>
          <nav aria-label="Socials">
            <ul>
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackGa4Event('social_click', {
                        social_network: social.id,
                      })
                    }
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="footer__bottom">
          <p className="footer__meta">
            © {new Date().getFullYear()} KHWEZI K · Afro electronic music ·{' '}
            {contact.genres}
          </p>
          <BrandMark variant="star" className="footer__star" />
        </div>
      </footer>
    </section>
  )
}

function BookMotion({
  form,
  setForm,
  status,
  onSubmit,
  viewport,
}: {
  form: FormState
  setForm: Dispatch<SetStateAction<FormState>>
  status: SubmitStatus
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  viewport: ReturnType<typeof useMotionProfile>['viewport']
}) {
  return (
    <section className="book">
      <motion.div
        className="book__panel"
        id="contact"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewport}
        transition={{ duration: 0.9, ease: easeOut }}
      >
        <motion.p
          className="section-label"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.55, ease: easeOut, delay: 0.05 }}
        >
          05 · Bookings
        </motion.p>
        <motion.h2
          className="book__title"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.65, ease: easeOut, delay: 0.1 }}
        >
          Contact us
        </motion.h2>
        <motion.p
          className="book__lede"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.6, ease: easeOut, delay: 0.16 }}
        >
          For bookings, press and partnerships.
        </motion.p>

        <div className="book__sheet">
          <motion.div
            className="book__aside"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={viewport}
            transition={{ duration: 0.7, ease: easeOut, delay: 0.2 }}
          >
            <p className="book__aside-label">Bookings</p>
            <a
              className="book__aside-mail"
              href={`mailto:${contact.email}`}
              onClick={() =>
                trackGa4Event('email_click', { email_type: 'bookings' })
              }
            >
              {contact.email}
            </a>
            <p className="book__aside-label book__aside-label--follow">
              Partnerships
            </p>
            <a
              className="book__aside-mail"
              href={`mailto:${contact.partnershipsEmail}`}
              onClick={() =>
                trackGa4Event('email_click', { email_type: 'partnerships' })
              }
            >
              {contact.partnershipsEmail}
            </a>
          </motion.div>

          <ContactForm
            form={form}
            setForm={setForm}
            status={status}
            onSubmit={onSubmit}
          />
        </div>
      </motion.div>

      <Press />

      <footer className="footer" id="socials">
        <motion.div
          className="footer__socials"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.7, ease: easeOut }}
        >
          <p className="section-label">07 · Socials</p>
          <h2 className="section-title footer__title">Stay connected.</h2>
          <nav aria-label="Socials">
            <ul>
              {socials.map((social, index) => (
                <motion.li
                  key={social.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewport}
                  transition={{
                    duration: 0.5,
                    ease: easeOut,
                    delay: 0.08 + index * 0.06,
                  }}
                >
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackGa4Event('social_click', {
                        social_network: social.id,
                      })
                    }
                  >
                    {social.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </nav>
        </motion.div>

        <motion.div
          className="footer__bottom"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={viewport}
          transition={{ duration: 0.6, ease: easeOut, delay: 0.2 }}
        >
          <p className="footer__meta">
            © {new Date().getFullYear()} KHWEZI K · Afro electronic music ·{' '}
            {contact.genres}
          </p>
          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={viewport}
            transition={{ duration: 0.75, ease: easeOut, delay: 0.28 }}
          >
            <BrandMark variant="star" className="footer__star" />
          </motion.div>
        </motion.div>
      </footer>
    </section>
  )
}

export function Book() {
  const [form, setForm] = useState<FormState>(initialForm)
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const { soft, viewport } = useMotionProfile()

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'submitting') return
    if (form.website.trim()) return

    setStatus('submitting')

    try {
      const response = await fetch(formEndpointForTopic(form.topic), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          Name: form.name.trim(),
          Email: form.email.trim(),
          Topic: topicSubject(form.topic),
          Message: form.message.trim(),
          _replyto: form.email.trim(),
          _subject: `[KHWEZI K · ${topicSubject(form.topic)}] ${form.name.trim() || 'Website'}`,
          _template: 'basic',
          _captcha: 'false',
        }),
      })

      const payload = (await response.json().catch(() => null)) as {
        success?: string | boolean
        message?: string
      } | null

      const ok =
        response.ok &&
        (payload?.success === true || payload?.success === 'true')

      if (!ok) throw new Error(payload?.message ?? 'Send failed')

      trackGa4Event('contact_form_submit', {
        topic: form.topic,
        destination:
          form.topic === 'partnerships' ? 'partnerships' : 'bookings',
      })
      setStatus('success')
      setForm(initialForm)
    } catch {
      setStatus('error')
    }
  }

  const props = { form, setForm, status, onSubmit }

  return soft ? (
    <BookStatic {...props} />
  ) : (
    <BookMotion {...props} viewport={viewport} />
  )
}
