"use client"

import CallingScreen from "@/components/calling-screen"
import ConsultationForm from "@/components/consultation-form"
import SessionViewer from "@/components/session-viewer"
import { ThemeToggle } from "@/components/theme-toggle"
import WaitingScreen from "@/components/waiting-screen"
import { useState } from "react"

export interface ConsultationData {
  phone: string
}

export interface CallURLs {
  roomName: string
  transcriptUrl: string
  reportUrl: string
  analyticsUrl: string
  recordingUrl: string
}

export type AppState = "form" | "calling" | "waiting" | "dashboard"

export default function Home() {
  const [state, setState] = useState<AppState>("form")
  const [callUrls, setCallUrls] = useState<CallURLs | null>(null)
  const [consultationData, setConsultationData] = useState<ConsultationData | null>(null)

  // Called when form is submitted and API call starts
  const handleFormSubmit = (data: ConsultationData) => {
    setConsultationData(data)
    setState("calling")
  }

  // Called when API call succeeds and returns URLs
  const handleCallInitiated = (urls: CallURLs) => {
    setCallUrls(urls)
    setState("waiting")
  }

  // Called when polling detects data is available
  const handleDataReady = () => {
    setState("dashboard")
  }

  // Reset to start over
  const handleReset = () => {
    setCallUrls(null)
    setConsultationData(null)
    setState("form")
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4 bg-theme-primary overflow-hidden font-sans">
      {/* Background Grid & Gradient */}
      <div className="absolute inset-0 w-full h-full bg-grid-small pointer-events-none opacity-40"></div>
      <div className="absolute inset-0 w-full h-full bg-theme-primary [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center justify-center">
        {state === "form" && (
          <ConsultationForm onSubmit={handleFormSubmit} />
        )}
        {state === "calling" && consultationData && (
          <CallingScreen
            consultationData={consultationData}
            onCallInitiated={handleCallInitiated}
            onError={handleReset}
          />
        )}
        {state === "waiting" && callUrls && (
          <WaitingScreen
            callUrls={callUrls}
            onDataReady={handleDataReady}
            onTimeout={handleReset}
          />
        )}
        {state === "dashboard" && callUrls && consultationData && (
          <SessionViewer
            callUrls={callUrls}
            consultationData={consultationData}
            onReset={handleReset}
          />
        )}
      </div>
      <ThemeToggle />
    </main>
  )
}
