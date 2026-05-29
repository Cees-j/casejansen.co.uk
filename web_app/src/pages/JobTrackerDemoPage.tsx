import { DemoChrome } from '../components/DemoChrome'
import { JobDemoApp } from '../demos/job/JobDemoApp'
import '../demos/job/styles.css'

export function JobTrackerDemoPage() {
  return (
    <div className="demo-scope" id="demo-root">
      <DemoChrome />
      <JobDemoApp />
    </div>
  )
}
