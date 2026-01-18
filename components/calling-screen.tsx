"use client"

import type { CallURLs, ConsultationData } from "@/app/page"
import { Loader2, Phone, X } from "lucide-react"
import { useEffect, useState, useRef } from "react"

interface CallingScreenProps {
  consultationData: ConsultationData
  onCallInitiated: (urls: CallURLs) => void
  onError: () => void
}

export default function CallingScreen({ consultationData, onCallInitiated, onError }: CallingScreenProps) {
  const [error, setError] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)

  // Generate room name logic
  const generateRoomName = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '')
    const timestamp = Date.now()
    return `${cleanPhone}${timestamp}`
  }

  const initiateCall = async () => {
    // Prevent simultaneous calls
    if (retrying) {
      console.warn("Call already in progress, ignoring duplicate request")
      return
    }

    setError(null)
    setRetrying(true)

    try {
      const roomName = generateRoomName(consultationData.phone)
      const cleanPhone = consultationData.phone.replace(/\D/g, '')
      // If user typed +, keep it. If just digits, assume it needs a +
      const hasPlus = consultationData.phone.trim().startsWith('+')
      const phoneNumber = hasPlus ? consultationData.phone.trim() : `+${cleanPhone}`

      const payload = {
        number: phoneNumber,
        roomname: roomName,
        info: {
          "phone number": consultationData.phone.replace(/\D/g, '')
        }
      }

      const response = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      // CRITICAL FIX: explicit check for error property since status might be 200
      if (!response.ok || result.error) {
        const errorMessage = result.error || result.message || result.details?.message || `Failed to initiate call: ${response.status}`
        throw new Error(errorMessage)
      }

      const finalRoomName = result.roomName || roomName

      // Fetch call logs to get the URLs from metadata
      console.log('Fetching call logs for room:', finalRoomName)
      const callLogs = await fetchCallLogs(finalRoomName)

      if (!callLogs) {
        throw new Error('Failed to retrieve call log details')
      }

      onCallInitiated({
        roomName: finalRoomName,
        transcriptUrl: callLogs.metadata.transcriptUrl,
        reportUrl: callLogs.metadata.reportUrl,
        analyticsUrl: callLogs.metadata.analyticsUrl,
        recordingUrl: callLogs.metadata.recordingUrl,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to initiate call"

      // Use warn for expected SIP errors to avoid Next.js error overlay
      const isSipError =
        message.includes("486") || message.includes("BUSY_HERE") ||
        message.includes("603") || message.includes("DECLINE") ||
        message.includes("480") || message.includes("TEMPORARILY_UNAVAILABLE") ||
        message.includes("404") || message.includes("NOT_FOUND") ||
        message.toLowerCase().includes("canceled")

      if (isSipError) {
        console.warn("Call failed with SIP status:", message)
      } else {
        console.error("Call initiation error:", err)
      }

      setError(message)
      setRetrying(false)
    }
  }

  const fetchCallLogs = async (roomName: string): Promise<any> => {
    const maxRetries = 3
    const retryDelay = 2000

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await fetch(`${process.env.BASE_URL}/getcalllogs`)

        if (!response.ok) {
          console.error(`Attempt ${attempt + 1}: Failed to fetch call logs`)
          if (attempt < maxRetries - 1) await new Promise(r => setTimeout(r, retryDelay))
          continue
        }

        const logs = await response.json()
        const callLog = logs.find((log: any) => log.roomname === roomName)

        if (callLog) return callLog

        console.warn(`Attempt ${attempt + 1}: Call log not found`)
        if (attempt < maxRetries - 1) await new Promise(r => setTimeout(r, retryDelay))
      } catch (error) {
        console.error(`Attempt ${attempt + 1}: Error:`, error)
        if (attempt < maxRetries - 1) await new Promise(r => setTimeout(r, retryDelay))
      }
    }

    return null
  }

  const hasInitiatedRef = useRef(false)

  useEffect(() => {
    if (!hasInitiatedRef.current) {
      hasInitiatedRef.current = true
      initiateCall()
    }
  }, [])

  // Helper to make errors user-friendly
  // Helper to make errors user-friendly
  // Helper to make errors user-friendly
  const getFriendlyError = (errorMsg: string) => {
    // Known SIP Statuses
    if (errorMsg.includes("BUSY_HERE") || errorMsg.includes("486")) {
      return { title: "User Busy", message: "The line is currently busy." }
    }
    if (errorMsg.includes("NOT_FOUND") || errorMsg.includes("404")) {
      return { title: "Invalid Number", message: "The number provided does not exist." }
    }
    if (errorMsg.includes("TEMPORARILY_UNAVAILABLE") || errorMsg.includes("480")) {
      return { title: "Unavailable", message: "The user is temporarily unavailable." }
    }
    if (errorMsg.includes("DECLINE") || errorMsg.includes("603")) {
      return { title: "Call Declined", message: "The call was declined by the user." }
    }
    if (errorMsg.toLowerCase().includes("canceled")) {
      return { title: "Call Canceled", message: "The system canceled the connection." }
    }
    if (errorMsg.toLowerCase().includes("timeout")) {
      return { title: "Connection Timeout", message: "The call timed out before connecting." }
    }

    // Default generic error
    // User requested only SIP status in title, so stick to "Call Failed" for unknown errors
    // but ensure the message is clean.
    return {
      title: "Call Failed",
      message: "We encountered an issue connecting the call."
    }
  }

  return (
    <div className="w-full max-w-[520px]">
      <div className="overflow-hidden rounded-2xl border border-theme-secondary bg-theme-panel">

        {/* Header - EXACT COPY from PlaygroundConnect style */}
        <div className="px-8 py-7 border-b border-theme-secondary">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <div className="space-y-1">
              <h1 className={`text-2xl font-semibold tracking-tight ${error ? "text-red-400" : "text-theme-primary"}`}>
                {!error ? "Calling You" : getFriendlyError(error).title}
              </h1>
              <p className="text-sm text-theme-muted">
                {!error
                  ? "We're connecting to your phone line."
                  : getFriendlyError(error).message}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 flex flex-col items-center">



          {!error ? (
            <div className="text-center space-y-4 w-full">
              <p className="text-theme-secondary text-sm">
                Connecting to <span className="font-semibold text-primary-400">{consultationData.phone}</span>
              </p>
              <div className="flex justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                <div className="w-2 h-2 rounded-full bg-primary-500"></div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6 w-full max-w-sm">


              <div className="flex gap-3">
                <button
                  onClick={() => initiateCall()}
                  className="flex-1 flex flex-row items-center justify-center text-xs font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 active:scale-[0.97] bg-theme-primary hover:bg-theme-secondary text-theme-primary border border-theme-secondary hover:border-theme-primary gap-2"
                  disabled={retrying}
                >
                  {retrying ? <Loader2 className="w-4 h-4 animate-spin" /> : "Try Again"}
                </button>
                <button
                  onClick={onError}
                  className="flex-1 flex flex-row items-center justify-center text-xs font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 active:scale-[0.97] bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20"
                >
                  Close
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {!error && (
        <p className="mt-4 text-center text-xs text-theme-muted">
          Please answer the incoming call to begin.
        </p>
      )}
    </div>
  )
}
