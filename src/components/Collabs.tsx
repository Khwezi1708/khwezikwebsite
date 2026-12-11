import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  collabLooks,
  type CollabLook,
} from '../data/collabs'
import { useMotionProfile } from '../hooks/useMotionProfile'
import { trackGa4Event, trackGa4SectionViewOnce } from '../lib/ga4'
import { BrandMark } from './BrandMark'
import './Collabs.css'

const easeOut = [0.22, 1, 0.36, 1] as const
const INSTAGRAM_EMBED_ID = 'instagram-embed-js'
const INSTAGRAM_EMBED_SRC = 'https://www.instagram.com/embed.js'

declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void
      }
    }
  }
}

function processInstagramEmbeds() {
  window.instgrm?.Embeds.process()
}

function useInstagramEmbeds(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    const run = () => {
      // Instagram needs a tick after React paints the blockquotes.
      window.setTimeout(() => processInstagramEmbeds(), 0)
    }

    const existing = document.getElementById(INSTAGRAM_EMBED_ID)
    if (existing) {
      run()
      return
    }

    const script = document.createElement('script')
    script.id = INSTAGRAM_EMBED_ID
    script.async = true
    script.src = INSTAGRAM_EMBED_SRC
    script.onload = run
    document.body.appendChild(script)
  }, [enabled])
}

function CollabsLightbox({
  lightbox,
  soft,
  onClose,
}: {
  lightbox: { src: string; alt: string } | null
  soft: boolean
  onClose: () => void
}) {
  if (!lightbox) return null

  if (soft) {
    return (
      <div
        className="collab__lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Image preview"
        onClick={onClose}
      >
        <button
          type="button"
          className="collab__lightbox-close"
          onClick={onClose}
          aria-label="Close image"
        >
          Close
        </button>
        <img
          src={lightbox.src}
          alt={lightbox.alt}
          onClick={(event) => event.stopPropagation()}
        />
      </div>
    )
  }

  return (
    <AnimatePresence>
      <motion.div
        className="collab__lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Image preview"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      >
        <button
          type="button"
          className="collab__lightbox-close"
          onClick={onClose}
          aria-label="Close image"
        >
          Close
        </button>
        <motion.img
          src={lightbox.src}
          alt={lightbox.alt}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: easeOut }}
          onClick={(event) => event.stopPropagation()}
        />
      </motion.div>
    </AnimatePresence>
  )
}

function InstagramPosts({
  posts,
  soft,
}: {
  posts: readonly string[]
  soft: boolean
}) {
  useInstagramEmbeds(!soft && posts.length > 0)

  if (posts.length === 0) return null

  if (soft) {
    return (
      <ul className="collab__ig-links">
        {posts.map((permalink) => (
          <li key={permalink}>
            <a
              href={permalink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackGa4Event('collab_instagram_click', {
                  destination: permalink,
                })
              }
            >
              View on Instagram →
            </a>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="collab__ig-gallery">
      {posts.map((permalink) => (
        <li key={permalink} className="collab__ig-shot">
          <blockquote
            className="instagram-media"
            data-instgrm-permalink={permalink}
            data-instgrm-version="14"
          >
            <a
              href={permalink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackGa4Event('collab_instagram_click', {
                  destination: permalink,
                })
              }
            >
              View this post on Instagram
            </a>
          </blockquote>
        </li>
      ))}
    </ul>
  )
}

function CollabMedia({
  look,
  soft,
  setLightbox,
  viewport,
}: {
  look: CollabLook
  soft: boolean
  setLightbox: (value: { src: string; alt: string } | null) => void
  viewport?: ReturnType<typeof useMotionProfile>['viewport']
}) {
  const images = look.images ?? []
  const posts = look.instagramPosts ?? []
  const hasImages = images.length > 0
  const hasPosts = posts.length > 0

  if (!hasImages && !hasPosts) return null

  return (
    <div className="collab__media">
      {look.postsIntro ? (
        <p className="collab__posts-intro">{look.postsIntro}</p>
      ) : null}

      {hasPosts ? <InstagramPosts posts={posts} soft={soft} /> : null}

      {hasImages ? (
        <ul className="collab__gallery">
          {images.map((src, index) => {
            const alt = `${look.partners} (${index + 1})`
            if (soft) {
              return (
                <li key={src} className="collab__shot">
                  <button
                    type="button"
                    className="collab__shot-btn"
                    onClick={() => {
                      trackGa4Event('collab_image_open', {
                        partners: look.partners,
                        image_index: index + 1,
                      })
                      setLightbox({ src, alt })
                    }}
                    aria-label={`Open image ${index + 1}`}
                  >
                    <img
                      src={src}
                      alt={alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                </li>
              )
            }

            return (
              <motion.li
                key={src}
                className="collab__shot"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{
                  duration: 0.75,
                  ease: easeOut,
                  delay: Math.min(index * 0.06, 0.3),
                }}
              >
                <button
                  type="button"
                  className="collab__shot-btn"
                  onClick={() => {
                    trackGa4Event('collab_image_open', {
                      partners: look.partners,
                      image_index: index + 1,
                    })
                    setLightbox({ src, alt })
                  }}
                  aria-label={`Open image ${index + 1}`}
                >
                  <img src={src} alt={alt} loading="lazy" />
                </button>
              </motion.li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

function CollabCopy({
  look,
  lookIndex,
  soft,
  viewport,
}: {
  look: CollabLook
  lookIndex: number
  soft: boolean
  viewport?: ReturnType<typeof useMotionProfile>['viewport']
}) {
  if (soft) {
    return (
      <div className="collab__copy">
        {lookIndex === 0 ? (
          <p className="section-label">04 · Collabs</p>
        ) : null}
        <h2 className="collab__title">{look.partners}</h2>
        {look.lead ? <p className="collab__lead">{look.lead}</p> : null}
        {look.body ? <p className="collab__body">{look.body}</p> : null}
        {look.tagline ? (
          <p
            className={`collab__tagline collab__tagline--${look.taglineTone ?? 'honey'}`}
          >
            {look.tagline}
          </p>
        ) : null}
        {look.credits.length > 0 ? (
          <ul className="collab__credits">
            {look.credits.map((credit) => (
              <li key={credit.role}>
                <span className="collab__credit-role">{credit.role}</span>
                <span className="collab__credit-name">{credit.name}</span>
                {credit.handle ? (
                  <span className="collab__credit-handle">{credit.handle}</span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    )
  }

  return (
    <div className="collab__copy">
      {lookIndex === 0 ? (
        <motion.p
          className="section-label"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.55, ease: easeOut }}
        >
          04 · Collabs
        </motion.p>
      ) : null}
      <motion.h2
        className="collab__title"
        initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={viewport}
        transition={{ duration: 0.85, ease: easeOut, delay: 0.08 }}
      >
        {look.partners}
      </motion.h2>
      {look.lead ? (
        <motion.p
          className="collab__lead"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.7, ease: easeOut, delay: 0.16 }}
        >
          {look.lead}
        </motion.p>
      ) : null}
      {look.body ? (
        <motion.p
          className="collab__body"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.7, ease: easeOut, delay: 0.24 }}
        >
          {look.body}
        </motion.p>
      ) : null}
      {look.tagline ? (
        <motion.p
          className={`collab__tagline collab__tagline--${look.taglineTone ?? 'honey'}`}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.65, ease: easeOut, delay: 0.28 }}
        >
          {look.tagline}
        </motion.p>
      ) : null}
      {look.credits.length > 0 ? (
        <motion.ul
          className="collab__credits"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.65, ease: easeOut, delay: 0.3 }}
        >
          {look.credits.map((credit) => (
            <li key={credit.role}>
              <span className="collab__credit-role">{credit.role}</span>
              <span className="collab__credit-name">{credit.name}</span>
              {credit.handle ? (
                <span className="collab__credit-handle">{credit.handle}</span>
              ) : null}
            </li>
          ))}
        </motion.ul>
      ) : null}
    </div>
  )
}

function CollabsStatic({
  lightbox,
  setLightbox,
}: {
  lightbox: { src: string; alt: string } | null
  setLightbox: (value: { src: string; alt: string } | null) => void
}) {
  return (
    <section className="collabs">
      <div className="collabs__mark" aria-hidden="true">
        <BrandMark variant="star" className="collabs__star" />
      </div>

      {collabLooks.map((look, lookIndex) => (
        <article
          key={look.id}
          className="collab"
          id={lookIndex === 0 ? 'collabs' : undefined}
        >
          <CollabCopy look={look} lookIndex={lookIndex} soft />
          <CollabMedia look={look} soft setLightbox={setLightbox} />
        </article>
      ))}

      <CollabsLightbox
        lightbox={lightbox}
        soft
        onClose={() => setLightbox(null)}
      />
    </section>
  )
}

function CollabsMotion({
  lightbox,
  setLightbox,
  viewport,
}: {
  lightbox: { src: string; alt: string } | null
  setLightbox: (value: { src: string; alt: string } | null) => void
  viewport: ReturnType<typeof useMotionProfile>['viewport']
}) {
  return (
    <section className="collabs">
      <motion.div
        className="collabs__mark"
        aria-hidden="true"
        initial={{ opacity: 0, filter: 'blur(14px)' }}
        whileInView={{ opacity: 1, filter: 'blur(0px)' }}
        viewport={viewport}
        transition={{ duration: 1.05, ease: easeOut }}
      >
        <BrandMark variant="star" className="collabs__star" />
      </motion.div>

      {collabLooks.map((look, lookIndex) => (
        <article
          key={look.id}
          className="collab"
          id={lookIndex === 0 ? 'collabs' : undefined}
        >          <CollabCopy
            look={look}
            lookIndex={lookIndex}
            soft={false}
            viewport={viewport}
          />
          <CollabMedia
            look={look}
            soft={false}
            setLightbox={setLightbox}
            viewport={viewport}
          />
        </article>
      ))}

      <CollabsLightbox
        lightbox={lightbox}
        soft={false}
        onClose={() => setLightbox(null)}
      />
    </section>
  )
}

export function Collabs() {
  const { soft, viewport } = useMotionProfile()
  const [lightbox, setLightbox] = useState<{
    src: string
    alt: string
  } | null>(null)

  useEffect(() => trackGa4SectionViewOnce('collabs', 'collab_view'), [])

  useEffect(() => {
    if (!lightbox) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightbox])

  return soft ? (
    <CollabsStatic lightbox={lightbox} setLightbox={setLightbox} />
  ) : (
    <CollabsMotion
      lightbox={lightbox}
      setLightbox={setLightbox}
      viewport={viewport}
    />
  )
}
