"use client"

import type { CallURLs } from "@/app/page"
import { AlertCircle, Check, Clock, Loader2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"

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

  const MAX_ATTEMPTS = 60 // 5 minutes at 5 second intervals
  const POLL_INTERVAL = 5000 // 5 seconds

  const checkDataAvailability = async () => {
    setStatus("checking")
    setAttempts(prev => prev + 1)

    try {
      // Try to fetch the transcript URL through our proxy
      const response = await fetch(callUrls.transcriptUrl)
      
      if (response.ok) {
        const data = await response.json()
        
        // Check if we got valid content (not an error response)
        // The data should have transcript entries
        if (data && !data.error && (Array.isArray(data) ? data.length > 0 : Object.keys(data).length > 0)) {
          setStatus("ready")
          // Small delay for animation
          setTimeout(() => {
            onDataReady()
          }, 1000)
          return true
        }
      }
      
      setStatus("waiting")
      return false
    } catch (err) {
      // 404 or XML error means data not ready yet
      console.log("Data not ready yet, continuing to poll...")
      setStatus("waiting")
      return false
    }
  }

  useEffect(() => {
    // Start polling immediately
    checkDataAvailability()

    // Set up polling interval
    intervalRef.current = setInterval(async () => {
      if (attempts >= MAX_ATTEMPTS) {
        setStatus("timeout")
        if (intervalRef.current) clearInterval(intervalRef.current)
        return
      }

      const ready = await checkDataAvailability()
      if (ready && intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }, POLL_INTERVAL)

    // Set up elapsed time counter
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1)
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-white">
      <div className="text-center max-w-md animate-fadeInUp">
        {/* Animated Status Icon */}
        <div className="mb-6 sm:mb-8 flex justify-center">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24">
            {status === "ready" ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                  <Check className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={3} />
                </div>
              </div>
            ) : status === "timeout" ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
                  <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
            ) : (
              <>
                {/* Animated rings */}
                <div className="absolute inset-0 bg-[#5170ff]/10 rounded-full animate-pulse"></div>
                <div className="absolute inset-2 bg-[#5170ff]/20 rounded-full"></div>
                
                {/* Center icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#5170ff] rounded-full flex items-center justify-center shadow-lg">
                    {status === "checking" ? (
                      <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-spin" />
                    ) : (
                      <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {status === "ready" ? (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-green-600 mb-2 sm:mb-3">Call Complete!</h2>
            <p className="text-gray-600 text-sm sm:text-base mb-4">Loading your session insights...</p>
          </>
        ) : status === "timeout" ? (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-orange-600 mb-2 sm:mb-3">Taking Longer Than Expected</h2>
            <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">
              The call data isn't available yet. This might happen if the call is still ongoing or there was an issue.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
              <button
                onClick={() => {
                  setAttempts(0)
                  setStatus("waiting")
                  checkDataAvailability()
                }}
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-[#5170ff] text-white rounded-lg font-medium hover:bg-[#3d5acc] transition-colors text-sm sm:text-base"
              >
                Keep Waiting
              </button>
              <button
                onClick={onTimeout}
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-sm sm:text-base"
              >
                Start Over
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-black mb-2 sm:mb-3">
              {status === "checking" ? "Checking..." : "Waiting for Call to End"}
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mb-3 sm:mb-4">
              Please complete your consultation call. We'll automatically load your results when done.
            </p>

            {/* Timer and progress */}
            <div className="bg-gray-50 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 border border-gray-200">
              <div className="flex items-center justify-center gap-2 mb-2 sm:mb-3">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#5170ff]" />
                <span className="text-xl sm:text-2xl font-mono font-bold text-black">{formatTime(elapsedTime)}</span>
              </div>
              <p className="text-sm text-gray-500">Call in progress</p>
            </div>

            {/* Room info */}
            <div className="text-sm text-gray-500">
              <p>Room: <span className="font-mono text-gray-700">{callUrls.roomName}</span></p>
            </div>

            {/* Animated dots */}
            <div className="mt-4 sm:mt-6 flex justify-center gap-2">
              {[0, 1, 2].map((dot) => (
                <div
                  key={dot}
                  className="w-2 h-2 rounded-full bg-[#5170ff] animate-bounce"
                  style={{ animationDelay: `${dot * 0.15}s` }}
                ></div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
