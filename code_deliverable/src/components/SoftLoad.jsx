import { Component, Suspense } from 'react'

// Wrap an optional 3D asset (lighting HDR, figurines…) so a slow or failed
// download never takes the whole desk down: while it loads it renders nothing,
// and if it fails it is simply left out. Used inside the r3f <Canvas>.
class SkipOnError extends Component {
    state = { failed: false }
    static getDerivedStateFromError() { return { failed: true } }
    componentDidCatch(error) { console.warn('[SoftLoad] skipped an asset that failed to load:', error?.message || error) }
    render() { return this.state.failed ? null : this.props.children }
}

export function SoftLoad({ children }) {
    return (
        <SkipOnError>
            <Suspense fallback={null}>{children}</Suspense>
        </SkipOnError>
    )
}
