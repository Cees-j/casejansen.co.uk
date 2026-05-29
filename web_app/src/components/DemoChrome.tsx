import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function DemoChrome() {
  return (
    <div className="demo-chrome">
      <div className="demo-chrome__inner">
        <Link to="/examples" className="demo-chrome__back">
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          Back to examples
        </Link>
        <span className="demo-chrome__label">Interactive demo — sample data only</span>
      </div>
    </div>
  )
}
