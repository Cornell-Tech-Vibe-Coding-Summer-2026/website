import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { AnimatePresence } from 'framer-motion'
import { LoadingScreen } from './LoadingScreen'

// Loading screen for the 3D scene: tracks real asset progress (drei's
// useProgress) and fades out once everything has loaded.
// onLite: switch to the lite (no-3D) view — offered after a few seconds.
export function LoadingOverlay({ onLite }) {
    const { progress, active } = useProgress()
    const [hidden, setHidden] = useState(false)
    const [finishing, setFinishing] = useState(false)

    // Once nothing is loading, sweep the bar to 100% and then fade out.
    // When every asset is already in the loader cache (e.g. StrictMode's dev
    // double-mount), useProgress never fires at all — progress stays 0 with
    // nothing active — so "idle below 100%" must also count as done, with a
    // grace period long enough for a real first load to kick in.
    useEffect(() => {
        if (active) return
        const t = setTimeout(() => setFinishing(true), progress >= 100 ? 0 : 1200)
        return () => clearTimeout(t)
    }, [active, progress])

    useEffect(() => {
        if (!finishing) return
        const t = setTimeout(() => setHidden(true), 700)
        return () => clearTimeout(t)
    }, [finishing])

    return (
        <AnimatePresence>
            {!hidden && <LoadingScreen progress={progress} finishing={finishing} onLite={onLite} />}
        </AnimatePresence>
    )
}
