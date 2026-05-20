import { Link } from 'react-router-dom'
import {
  BarChart3,
  Cog,
  LayoutDashboard,
  RefreshCw,
} from 'lucide-react'
import { ContactForm } from '../components/ContactForm'
import { SiteFooter } from '../components/SiteFooter'
import { site } from '../site.config'

const services = [
  {
    icon: BarChart3,
    title: 'Data & Dashboards',
    description:
      'Turn scattered business data into clear dashboards so you can see what is happening without chasing spreadsheets.',
  },
  {
    icon: Cog,
    title: 'Workflow Automation',
    description:
      'Replace repetitive admin with simple software that moves work along and reduces manual errors.',
  },
  {
    icon: LayoutDashboard,
    title: 'Custom Internal Tools',
    description:
      'Build tools that match the way your business actually runs, instead of forcing your team into a system that does not fit.',
  },
  {
    icon: RefreshCw,
    title: 'Legacy System Modernisation',
    description:
      'Improve old spreadsheets, paper forms, and outdated tools without disrupting the parts of your business that still work.',
  },
] as const

const steps = [
  {
    number: '1',
    title: 'Free 30-Min Call',
    description: 'You tell me what\'s broken.',
  },
  {
    number: '2',
    title: 'Discovery Session',
    description: 'I map what to build and what it costs.',
  },
  {
    number: '3',
    title: 'Build & handover',
    description: 'Fixed price for the build. Ongoing support only if you want it.',
  },
] as const

function scrollToContact() {
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
}

export function HomePage() {
  const heroSubline = `Freelance developer based in the ${site.town}, helping small businesses replace spreadsheets and paper systems with software that actually works.`

  return (
    <>
      <header className="hero">
        <div className="container hero__inner">
          <h1 className="hero__headline">
            Your business has grown. Your systems haven&apos;t. Let&apos;s fix
            that.
          </h1>
          <p className="hero__subline">{heroSubline}</p>
          <button
            type="button"
            className="btn btn--primary btn--hero"
            onClick={scrollToContact}
          >
            Get in touch
          </button>
        </div>
      </header>

      <main>
        <section className="section section--problem" aria-label="The problem">
          <div className="container problem">
            <p>Your business has outgrown Excel but proper software feels out of reach.</p>
            <p>Off-the-shelf tools don&apos;t quite fit how you work.</p>
            <p>Agencies quote £20k for work that shouldn&apos;t need anywhere near that budget.</p>
          </div>
        </section>

        <section className="section" aria-labelledby="what-i-do">
          <div className="container">
            <h2 id="what-i-do" className="section__title">
              What I Do
            </h2>
            <ul className="tiles">
              {services.map(({ icon: Icon, title, description }) => (
                <li key={title} className="tile">
                  <span className="tile__icon" aria-hidden="true">
                    <Icon size={24} strokeWidth={1.75} />
                  </span>
                  <h3 className="tile__title">{title}</h3>
                  <p className="tile__text">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section section--muted" aria-labelledby="how-it-works">
          <div className="container">
            <h2 id="how-it-works" className="section__title">
              How it works
            </h2>
            <ol className="steps">
              {steps.map(({ number, title, description }) => (
                <li key={number} className="step">
                  <span className="step__number" aria-hidden="true">
                    {number}
                  </span>
                  <div>
                    <h3 className="step__title">{title}</h3>
                    <p className="step__text">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section" aria-labelledby="example-projects">
          <div className="container demo">
            <h2 id="example-projects" className="section__title">
              Example projects
            </h2>
            <p>
              Check out some example projects — short walkthroughs of tools built
              to replace spreadsheets and manual admin.
            </p>
            <Link to="/examples" className="btn btn--secondary">
              View example projects
            </Link>
          </div>
        </section>

        <section className="section section--muted" aria-labelledby="about">
          <div className="container about">
            <h2 id="about" className="section__title">
              About
            </h2>
            <div className="about__copy">
              <p>
                I&apos;m {site.name}, a freelance developer based in the{' '}
                {site.town}.
              </p>
              <p>
                I build practical software for small businesses that have outgrown
                spreadsheets, paper forms, and manual admin.
              </p>
              <p>
                I like solving the unglamorous problems that quietly cost people
                hours every week.
              </p>
              <p>
                My aim is to give business owners tools they understand, own, and
                actually want to use.
              </p>
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="section section--contact"
          aria-labelledby="contact-heading"
        >
          <div className="container contact">
            <h2 id="contact-heading" className="section__title">
              Contact
            </h2>
            <p className="contact__reassurance">
              I&apos;ll reply within 2 business days.
            </p>

            <div
              className={`contact__grid${site.email || site.linkedIn ? '' : ' contact__grid--form-only'}`}
            >
              {site.email || site.linkedIn ? (
                <div className="contact__details">
                  {site.email ? (
                    <p>
                      <a href={`mailto:${site.email}`} className="contact__email">
                        {site.email}
                      </a>
                    </p>
                  ) : null}
                  {site.linkedIn ? (
                    <p>
                      <a
                        href={site.linkedIn}
                        className="link-external"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        LinkedIn
                      </a>
                    </p>
                  ) : null}
                </div>
              ) : null}

              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
