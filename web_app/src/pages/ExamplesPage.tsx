import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SiteFooter } from '../components/SiteFooter'
import { examples } from '../examples.config'
import { toEmbedUrl } from '../utils/videoEmbed'

export function ExamplesPage() {
  return (
    <>
      <header className="page-header">
        <div className="container page-header__inner">
          <Link to="/" className="page-header__back">
            <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
            Back to home
          </Link>
          <h1 className="page-header__title">Example projects</h1>
          <p className="page-header__intro">
            Short video walkthroughs of tools built for small businesses.
          </p>
        </div>
      </header>

      <main className="section">
        <div className="container">
          {examples.length === 0 ? (
            <p className="examples-empty">
              Examples are being added. Check back soon, or{' '}
              <Link to="/#contact">get in touch</Link> if you&apos;d like to see
              something specific.
            </p>
          ) : (
            <ul className="examples-list">
              {examples.map(({ id, title, description, videoUrl }) => {
                const embedUrl = toEmbedUrl(videoUrl)

                return (
                  <li key={id} className="example">
                    <div className="example__copy">
                      <h2 className="example__title">{title}</h2>
                      <p className="example__text">{description}</p>
                    </div>
                    {embedUrl ? (
                      <div className="example__video">
                        <iframe
                          src={embedUrl}
                          title={`Video: ${title}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <p className="example__error" role="alert">
                        Could not embed this video — check the URL in{' '}
                        <code>examples.config.ts</code>.
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  )
}
