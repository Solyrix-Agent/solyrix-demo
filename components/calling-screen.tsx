"use client"

import type { CallURLs, ConsultationData } from "@/app/page"
import { Loader2, Phone } from "lucide-react"
import { useEffect, useState } from "react"

interface CallingScreenProps {
  consultationData: ConsultationData
  onCallInitiated: (urls: CallURLs) => void
  onError: () => void
}

export default function CallingScreen({ consultationData, onCallInitiated, onError }: CallingScreenProps) {
  const [error, setError] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)

  // Generate room name: {phone}-{DD}{Mon}{YYYY}-{HHMM}
  const generateRoomName = (phone: string) => {
    const now = new Date()
    const day = String(now.getDate()).padStart(2, '0')
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const month = months[now.getMonth()]
    const year = now.getFullYear()
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    
    // Clean phone number - remove +91 prefix if present for room name
    const cleanPhone = phone.replace(/^\+91/, '').replace(/\D/g, '')
    
    return `${cleanPhone}-${day}${month}${year}-${hours}${minutes}`
  }

  // Ensure phone has +91 prefix
  const formatPhoneForAPI = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone.startsWith('91') && cleanPhone.length > 10) {
      return `+${cleanPhone}`
    }
    return `+91${cleanPhone}`
  }

  const initiateCall = async () => {
    setError(null)
    setRetrying(true)

    try {
      const roomName = generateRoomName(consultationData.phone)
      const phoneNumber = formatPhoneForAPI(consultationData.phone)

      const payload = {
        number: phoneNumber,
        roomname: roomName,
        info: {
          Name: consultationData.name,
          email: consultationData.email,
          "phone number": consultationData.phone.replace(/\D/g, '')
        }
      }

      const response = await fetch("/api/call", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || errorData.details || `Failed to initiate call: ${response.status}`)
      }

      const result = await response.json()

      // Use URLs from response, wrap through proxy
      const urls: CallURLs = {
        roomName: result.roomName || roomName,
        transcriptUrl: "/api/proxy?url=" + encodeURIComponent(result.transcriptUrl),
        reportUrl: "/api/proxy?url=" + encodeURIComponent(result.reportUrl),
        analyticsUrl: "/api/proxy?url=" + encodeURIComponent(result.analyticsUrl),
        recordingUrl: "/api/proxy?url=" + encodeURIComponent(result.recordingUrl),
      }

      onCallInitiated(urls)
    } catch (err) {
      console.error("Call initiation error:", err)
      setError(err instanceof Error ? err.message : "Failed to initiate call")
      setRetrying(false)
    }
  }

  useEffect(() => {
    initiateCall()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-white">
      <div className="text-center max-w-md animate-fadeInUp">
        {/* Animated Phone Icon */}
        <div className="mb-6 sm:mb-8 flex justify-center">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24">
            {/* Animated rings */}
            <div className="absolute inset-0 bg-[#5170ff]/10 rounded-full animate-ping"></div>
            <div className="absolute inset-2 bg-[#5170ff]/20 rounded-full animate-pulse"></div>
            <div className="absolute inset-4 bg-[#5170ff]/30 rounded-full"></div>
            
            {/* Phone icon container */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#5170ff] rounded-full flex items-center justify-center shadow-lg">
                <Phone className="w-6 h-6 sm:w-7 sm:h-7 text-white animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        {!error ? (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-black mb-2 sm:mb-3">Calling You...</h2>
            <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">
              We're connecting to <span className="font-semibold text-[#5170ff]">{consultationData.phone}</span>
            </p>
            <p className="text-sm text-gray-500">
              Please answer the incoming call to start your consultation
            </p>

            <div className="mt-6 sm:mt-8 flex justify-center gap-2">
              {[0, 1, 2].map((dot) => (
                <div
                  key={dot}
                  className="w-3 h-3 rounded-full bg-[#5170ff] animate-bounce"
                  style={{ animationDelay: `${dot * 0.15}s` }}
                ></div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl sm:text-2xl font-bold text-red-600 mb-2 sm:mb-3">Connection Failed</h2>
            <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">{error}</p>
            
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
              <button
                onClick={initiateCall}
                disabled={retrying}
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-[#5170ff] text-white rounded-lg font-medium hover:bg-[#3d5acc] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 text-sm sm:text-base"
              >
                {retrying ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Retrying...
                  </>
                ) : (
                  <>
                    <Phone className="w-5 h-5" />
                    Try Again
                  </>
                )}
              </button>
              <button
                onClick={onError}
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-sm sm:text-base"
              >
                Go Back
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
