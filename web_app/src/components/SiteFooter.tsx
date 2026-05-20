import { site } from '../site.config'

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          © {new Date().getFullYear()} {site.name} · {site.town}
        </p>
      </div>
    </footer>
  )
}
