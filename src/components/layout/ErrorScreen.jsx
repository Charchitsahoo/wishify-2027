import { Component } from 'react'
import { errorScreen } from '../../content/site'
import { Button } from '../ui/Button'

/** Shows a way back instead of an empty page if something in the app fails. */
export class ErrorScreen extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main role="alert" className="grid min-h-svh place-items-center px-gutter text-center">
        <div className="flex max-w-xl flex-col items-center">
          <h1 className="text-title">{errorScreen.title}</h1>
          <p className="mt-5 text-lead text-mist">{errorScreen.intro}</p>
          <Button className="mt-9" size="xl" onClick={() => window.location.reload()}>
            {errorScreen.action}
          </Button>
        </div>
      </main>
    )
  }
}
