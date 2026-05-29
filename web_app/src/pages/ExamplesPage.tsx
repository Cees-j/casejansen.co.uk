import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SiteFooter } from '../components/SiteFooter'
import { examples } from '../examples.config'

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
            Interactive demos built for small businesses — click through with sample
            data, no login required.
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
              {examples.map(({ id, title, description, demoPath }) => (
                <li key={id} className="example">
                  <div className="example__copy">
                    <h2 className="example__title">{title}</h2>
                    <p className="example__text">{description}</p>
                    <Link to={demoPath} className="btn btn--secondary example__cta">
                      Try interactive demo
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  )
}
