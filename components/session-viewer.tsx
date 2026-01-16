"use client"

import type { CallURLs, ConsultationData } from "@/app/page"
import AnalyticsTab from "@/components/analytics-tab"
import FlowTab from "@/components/flow-tab"
import TranscriptTab from "@/components/transcript-tab"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, BarChart3, MessageCircle, Zap } from "lucide-react"
import { useState } from "react"

interface SessionViewerProps {
  callUrls: CallURLs
  consultationData: ConsultationData
  onReset: () => void
}

export default function SessionViewer({ callUrls, consultationData, onReset }: SessionViewerProps) {
  const [activeTab, setActiveTab] = useState("flow")

  return (
    <div className="min-h-screen bg-white p-3 sm:p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fadeInUp">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black mb-1 sm:mb-2">
                Session Replay
              </h1>
              <p className="text-gray-600">
                Room: <span className="font-semibold text-black">{callUrls.roomName}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={onReset}
                variant="outline"
                className="gap-2 border-gray-300 hover:bg-gray-50 text-gray-700 bg-white"
              >
                <ArrowLeft className="w-4 h-4" />
                New Consultation
              </Button>
            </div>
          </div>

          {/* User Info Card */}
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">Name</p>
                  <p className="font-semibold text-black text-sm sm:text-base truncate">{consultationData.name}</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">Email</p>
                  <p className="font-semibold text-black text-sm sm:text-base truncate">{consultationData.email}</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">Phone</p>
                  <p className="font-semibold text-black text-sm sm:text-base">{consultationData.phone}</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-0.5 sm:mb-1">Occupation</p>
                  <p className="font-semibold text-black text-sm sm:text-base truncate">{consultationData.occupation}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="animate-fadeInUp">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="sticky top-4 z-10 mb-6">
              <TabsList className="inline-flex w-auto mx-auto bg-gray-50 border border-gray-200 p-0.5 sm:p-1 rounded-full shadow-sm">
                <TabsTrigger 
                  value="flow" 
                  className="gap-1 sm:gap-2 px-3 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 data-[state=active]:bg-[#5170ff] data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:text-gray-800"
                >
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline sm:inline">Flow</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="analytics" 
                  className="gap-1 sm:gap-2 px-3 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 data-[state=active]:bg-[#5170ff] data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:text-gray-800"
                >
                  <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline sm:inline">Analytics</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="transcript" 
                  className="gap-1 sm:gap-2 px-3 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 data-[state=active]:bg-[#5170ff] data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:text-gray-800"
                >
                  <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline sm:inline">Transcript</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="flow" className="animate-fadeInUp">
              <FlowTab reportUrl={callUrls.reportUrl} />
            </TabsContent>

            <TabsContent value="analytics" className="animate-fadeInUp">
              <AnalyticsTab analyticsUrl={callUrls.analyticsUrl} />
            </TabsContent>

            <TabsContent value="transcript" className="animate-fadeInUp">
              <TranscriptTab transcriptUrl={callUrls.transcriptUrl} recordingUrl={callUrls.recordingUrl} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
