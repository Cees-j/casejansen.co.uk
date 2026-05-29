import { DemoChrome } from '../components/DemoChrome'
import { QuoteCalculator } from '../demos/quoter/components/QuoteCalculator'
import '../demos/quoter/styles.css'

export function InstantQuoteDemoPage() {
  return (
    <div className="demo-scope" id="demo-root">
      <DemoChrome />
      <QuoteCalculator />
    </div>
  )
}
