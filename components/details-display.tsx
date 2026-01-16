"use client"

import type { ConsultationData } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Briefcase, CheckCircle, Download, FileText, Mail, Phone } from "lucide-react"

interface DetailsDisplayProps {
  data: ConsultationData
  onReset: () => void
}

export default function DetailsDisplay({ data, onReset }: DetailsDisplayProps) {
  const handleDownload = () => {
    const text = `Consultation Details\n\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nOccupation: ${data.occupation}\n\nRequirements:\n${data.requirements}`
    const element = document.createElement("a")
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(text))
    element.setAttribute("download", `consultation-${data.name.replace(/\s/g, "-")}.txt`)
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl">
        {/* Success Header */}
        <div className="mb-6 sm:mb-10 text-center">
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full blur-lg opacity-30 animate-pulse"></div>
              <div className="relative inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-500">
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white animate-pulse" />
              </div>
            </div>
          </div>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-2 sm:mb-3 tracking-tight">Consultation Submitted</h1>
          <p className="text-lg text-slate-400 max-w-lg mx-auto">
            Thank you! Your consultation request has been successfully submitted. Our team will review your information
            and contact you shortly.
          </p>
        </div>

        {/* Details Card */}
        <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm shadow-2xl mb-6 sm:mb-8">
          <CardHeader className="space-y-1 sm:space-y-2 border-b border-slate-700/50">
            <CardTitle className="text-xl sm:text-2xl text-white">Your Submission Details</CardTitle>
            <CardDescription className="text-slate-400">
              Here's a summary of the information you provided
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 sm:pt-8">
            <div className="space-y-4 sm:space-y-6">
              {/* Name */}
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-400 mb-0.5 sm:mb-1">Full Name</p>
                  <p className="text-base sm:text-lg text-white font-medium">{data.name}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-400 mb-0.5 sm:mb-1">Email Address</p>
                  <a
                    href={`mailto:${data.email}`}
                    className="text-base sm:text-lg text-blue-400 hover:text-blue-300 font-medium break-all"
                  >
                    {data.email}
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <Phone className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-400 mb-0.5 sm:mb-1">Phone Number</p>
                  <a href={`tel:${data.phone}`} className="text-base sm:text-lg text-blue-400 hover:text-blue-300 font-medium">
                    {data.phone}
                  </a>
                </div>
              </div>

              {/* Occupation */}
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-400 mb-0.5 sm:mb-1">Occupation</p>
                  <p className="text-base sm:text-lg text-white font-medium">{data.occupation}</p>
                </div>
              </div>

              {/* Requirements */}
              {data.requirements && (
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-500/10 border border-blue-500/30">
                      <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-slate-400 mb-1 sm:mb-2">Requirements</p>
                    <p className="text-white text-sm sm:text-base whitespace-pre-wrap leading-relaxed">{data.requirements}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <Button
            onClick={handleDownload}
            variant="outline"
            className="border-slate-600 text-slate-200 hover:bg-slate-700/50 h-11 font-semibold bg-transparent"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Details
          </Button>
          <Button
            onClick={onReset}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white h-11 font-semibold"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Submit Another
          </Button>
        </div>

        {/* Footer Note */}
        <div className="mt-6 sm:mt-8 p-3 sm:p-4 rounded-lg bg-slate-800/30 border border-slate-700/50">
          <p className="text-xs sm:text-sm text-slate-400 text-center">
            <span className="font-semibold text-slate-300">Next steps:</span> Our team will contact you at the phone
            number and email provided within the next 24 hours.
          </p>
        </div>
      </div>
    </main>
  )
}
