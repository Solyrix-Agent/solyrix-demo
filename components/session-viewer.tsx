"use client"

import type { CallURLs, ConsultationData } from "@/app/page"
import AnalyticsTab from "@/components/analytics-tab"
import FlowTab from "@/components/flow-tab"
import TranscriptTab from "@/components/transcript-tab"
import { ArrowLeft, BarChart3, Captions, ChartArea, MessageCircle, Workflow, Zap } from "lucide-react"
import { useState } from "react"

interface SessionViewerProps {
  callUrls: CallURLs
  consultationData: ConsultationData
  onReset: () => void
}

// Mimic PlaygroundTile
const Tile = ({ title, children, className = "" }: { title?: string, children: React.ReactNode, className?: string }) => (
  <div className={`flex flex-col rounded-xl bg-theme-secondary/30 backdrop-blur-sm border border-theme-secondary text-theme-primary ${className}`}>
    {title && (
      <div className="flex items-center justify-center text-[10px] uppercase py-2 border-b border-theme-secondary tracking-[0.15em] text-theme-muted font-medium bg-theme-tertiary/30">
        <h2>{title}</h2>
      </div>
    )}
    <div className="p-4 w-full h-full overflow-hidden">
      {children}
    </div>
  </div>
)

export default function SessionViewer({ callUrls, consultationData, onReset }: SessionViewerProps) {
  const [activeTab, setActiveTab] = useState("flow")

  return (
    <div className="min-h-screen p-4 flex flex-col h-screen overflow-hidden">
      {/* Header - mimics PlaygroundHeader roughly but simplified */}
      <div className="flex items-center justify-between pb-4 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-theme-primary tracking-tight">Session Analysis</h1>
          <span className="text-xs text-theme-muted font-mono px-2 py-1 rounded bg-theme-secondary/30 border border-theme-secondary">
            {callUrls.roomName}
          </span>
        </div>

        {/* Tab Switcher - visually similar to playground mobile tabs or button group */}
        <div className="flex bg-theme-secondary/30 rounded-lg p-1 border border-theme-secondary">
          {[
            { id: "flow", icon: Workflow, label: "Flow" },
            { id: "analytics", icon: ChartArea, label: "Analytics" },
            { id: "transcript", icon: Captions, label: "Transcript" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === tab.id
                ? "bg-theme-tertiary text-primary-400 shadow-sm"
                : "text-theme-muted hover:text-theme-primary"
                }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={onReset}
          className="flex flex-row items-center justify-center text-xs font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 active:scale-[0.97] text-theme-secondary hover:text-primary-400 gap-1 hover:bg-theme-secondary/10"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
      </div>

      {/* Dashboard Grid - mimics Playground layout */}
      <div className="flex flex-col lg:flex-row gap-4 grow overflow-hidden h-full pb-4">
        {/* Left Panel: User Info (Settings equivalent) */}
        <div className="lg:w-48 xl:w-56 shrink-0 flex flex-col gap-4">
          <Tile title="User Info" className="h-full">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-theme-muted mb-1">Contact</p>
                <p className="text-xs text-theme-secondary">{consultationData.phone}</p>
              </div>
              <div className="w-full border-t border-theme-secondary" />

            </div>
          </Tile>
        </div>

        {/* Center/Right Panel: Main Content */}
        <div className="grow flex flex-col h-full min-w-0">
          <Tile className="h-full grow" title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}>
            <div className="h-full overflow-y-auto pr-1 custom-scrollbar">
              {activeTab === "flow" && <FlowTab reportUrl={callUrls.reportUrl} />}
              {activeTab === "analytics" && <AnalyticsTab analyticsUrl={callUrls.analyticsUrl} />}
              {activeTab === "transcript" && <TranscriptTab transcriptUrl={callUrls.transcriptUrl} recordingUrl={callUrls.recordingUrl} />}
            </div>
          </Tile>
        </div>
      </div>
    </div>
  )
}
