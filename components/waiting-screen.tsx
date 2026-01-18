"use client"

import type { CallURLs } from "@/app/page"
import { AlertCircle, Check, Clock, Loader2, Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Orb } from "@/components/ui/orb"

interface WaitingScreenProps {
  callUrls: CallURLs
  onDataReady: () => void
  onTimeout: () => void
}

export default function WaitingScreen({ callUrls, onDataReady, onTimeout }: WaitingScreenProps) {
  const [status, setStatus] = useState<"waiting" | "checking" | "ready" | "timeout">("waiting")
  const [attempts, setAttempts] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const MAX_ATTEMPTS = 60
  const POLL_INTERVAL = 5000

  // Logic preserved
  const checkDataAvailability = async () => {
    setStatus("checking")
    setAttempts(prev => prev + 1)
    try {
      const response = await fetch(callUrls.transcriptUrl)
      if (response.ok) {
        const data = await response.json()
        if (data && !data.error && (Array.isArray(data) ? data.length > 0 : Object.keys(data).length > 0)) {
          setStatus("ready")
          setTimeout(() => onDataReady(), 1000)
          return true
        }
      }
      setStatus("waiting")
      return false
    } catch (err) {
      console.log("Data not ready yet", err)
      setStatus("waiting")
      return false
    }
  }

  useEffect(() => {
    // Polling removed as requested. Screen is now static.
    timerRef.current = setInterval(() => setElapsedTime(prev => prev + 1), 1000)

    // Poll room status to detect when call ends
    const statusInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/room-status?roomName=${encodeURIComponent(callUrls.roomName)}`)
        const data = await response.json()

        if (data.status === 'finished') {
          console.log('Call finished, transitioning to session viewer')
          clearInterval(statusInterval)
          clearInterval(timerRef.current!)
          // Trigger transition to SessionViewer
          onDataReady()
        }
      } catch (error) {
        console.error('Error checking room status:', error)
      }
    }, 3000) // Poll every 3 seconds

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      clearInterval(statusInterval)
    }
  }, [callUrls.roomName, onDataReady])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="w-full max-w-[520px]">
      <div className="overflow-hidden rounded-2xl border border-theme-secondary bg-theme-panel">

        {/* Header - EXACT COPY from PlaygroundConnect style */}
        <div className="px-8 py-7 border-b border-theme-secondary">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-theme-primary">
                {status === "ready" ? "Session Complete" :
                  status === "timeout" ? "Timeout" : "Call in Progress"}
              </h1>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 flex flex-col items-center">

          {/* ElevenLabs Orb - Call in Progress */}
          <div className="w-48 h-48">
            <Orb agentState="talking" />
          </div>

          <div className="mt-6 text-center">
            <div className="text-3xl font-mono font-bold text-theme-primary mb-1">
              {formatTime(elapsedTime)}
            </div>
            <p className="text-xs text-theme-muted uppercase tracking-wider">Duration</p>
          </div>

        </div>
      </div>
    </div>
  )
}
