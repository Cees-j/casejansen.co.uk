import { DemoChrome } from '../components/DemoChrome'
import { BarberDemoApp } from '../demos/barber/BarberDemoApp'
import '../demos/barber/styles.css'

export function BarberDashboardDemoPage() {
  return (
    <div className="demo-scope" id="demo-root">
      <DemoChrome />
      <BarberDemoApp />
    </div>
  )
}
