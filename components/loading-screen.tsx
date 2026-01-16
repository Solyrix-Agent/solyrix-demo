"use client"

import type { CallURLs } from "@/app/page"
import { Check, MessageSquare, Phone, Sparkles } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"

interface LoadingScreenProps {
  callUrls: CallURLs
  onComplete: () => void
}

export default function LoadingScreen({ callUrls, onComplete }: LoadingScreenProps) {
  const [loadingStep, setLoadingStep] = useState(-1)
  const [isComplete, setIsComplete] = useState(false)
  const [startTime] = useState(Date.now())

  const steps: { label: string; icon: ReactNode; duration: number }[] = [
    { label: "Initiating call", icon: <Phone className="w-8 h-8 text-[#5170ff]" />, duration: 1200 },
    { label: "Processing conversation", icon: <MessageSquare className="w-8 h-8 text-[#5170ff]" />, duration: 1500 },
    { label: "Generating insights", icon: <Sparkles className="w-8 h-8 text-[#5170ff]" />, duration: 1300 },
  ]

  useEffect(() => {
    // Minimum 2s delay before starting
    const minDelay = setTimeout(() => {
      setLoadingStep(0)
    }, 2000)

    return () => clearTimeout(minDelay)
  }, [])

  useEffect(() => {
    if (loadingStep === -1) return

    if (loadingStep < steps.length) {
      // Progress-based: each step completes based on its duration
      const timer = setTimeout(() => {
        if (loadingStep < steps.length - 1) {
          setLoadingStep(loadingStep + 1)
        } else {
          // All steps complete
          setIsComplete(true)
          setTimeout(() => {
            onComplete()
          }, 800)
        }
      }, steps[loadingStep].duration)

      return () => clearTimeout(timer)
    }
  }, [loadingStep, onComplete, steps])

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-white">
      <div className="text-center max-w-md animate-fadeInUp">
        {/* Animated Orb */}
        <div className="mb-8 sm:mb-12 flex justify-center">
          <div className="relative w-20 h-20 sm:w-28 sm:h-28">
            <div className="absolute inset-0 bg-[#5170ff]/15 rounded-full blur-2xl animate-pulse-soft"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-[#5170ff]/10 to-transparent rounded-full"></div>
            <div className="absolute inset-0 flex items-center justify-center animate-pulse-soft">
              {loadingStep >= 0 && steps[loadingStep]?.icon}
            </div>
          </div>
        </div>

        {/* Loading Steps */}
        <div className="space-y-3 sm:space-y-4 mb-8 sm:mb-12">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`p-3 sm:p-4 rounded-md transition-all duration-500 ${index <= loadingStep ? "bg-white shadow-md border border-gray-200" : "bg-gray-50 opacity-50"
                }`}
            >
              <p
                className={`font-medium text-sm sm:text-base transition-colors ${index <= loadingStep ? "text-black" : "text-gray-500"
                  }`}
              >
                {step.label}
              </p>
              {index === loadingStep && !isComplete && (
                <div className="mt-2 flex gap-1 justify-center">
                  {[0, 1, 2].map((dot) => (
                    <div
                      key={dot}
                      className="w-2 h-2 rounded-full bg-[#5170ff] animate-bounce"
                      style={{ animationDelay: `${dot * 0.1}s` }}
                    ></div>
                  ))}
                </div>
              )}
              {index < loadingStep && (
                <p className="text-sm text-emerald-600 mt-1 flex items-center justify-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Complete</span>
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Completion Message */}
        {isComplete && (
          <div className="animate-fadeInUp">
            <h2 className="text-xl sm:text-2xl font-bold text-black mb-2">All Set!</h2>
            <p className="text-gray-600">Loading your session insights...</p>
          </div>
        )}
      </div>
    </div>
  )
}
