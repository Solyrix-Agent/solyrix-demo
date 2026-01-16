"use client"

import type { CallURLs } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    Download,
    Loader2,
    MessageSquare,
    TrendingUp,
    Zap,
} from "lucide-react"
import { useEffect, useState } from "react"

interface CallAnalytics {
  id: number
  duration: number
  duration_category: {
    human: number
    agent: number
    silence: number
  }
  events: {
    interrogation: number
    negotiation: number
    objection: number
    explanation: number
  }
  sentiment: {
    positive: number
    negative: number
    neutral: number
    frustration: number
  }
  keywords: string[]
  topics: string[]
  summary: string
  timeline: Array<{
    timestamp: string
    description: string
  }>
}

interface CallResultsProps {
  callUrls: CallURLs
  onReset: () => void
}

export default function CallResults({ callUrls, onReset }: CallResultsProps) {
  const [analytics, setAnalytics] = useState<CallAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retryCount, setRetryCount] = useState(0)
  const maxRetries = 30 // 30 retries with 1 second interval = 30 seconds

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        console.log("[v0] Fetching analytics from:", callUrls.analyticsUrl)
        const response = await fetch(callUrls.analyticsUrl)

        if (!response.ok) {
          if (response.status === 404 && retryCount < maxRetries) {
            // Data not ready yet, retry
            console.log("[v0] Data not ready yet, retrying... Attempt", retryCount + 1)
            setTimeout(() => setRetryCount((prev) => prev + 1), 1000)
            return
          }
          throw new Error(`Failed to fetch analytics: ${response.status}`)
        }

        const data = await response.json()
        console.log("[v0] Analytics data received:", data)
        setAnalytics(data)
        setLoading(false)
        setError("")
      } catch (err) {
        console.log("[v0] Error fetching analytics:", err)
        if (retryCount < maxRetries) {
          console.log("[v0] Retrying... Attempt", retryCount + 1)
          setTimeout(() => setRetryCount((prev) => prev + 1), 1000)
        } else {
          setError(
            err instanceof Error ? err.message : "Failed to fetch call analytics. The call may still be processing.",
          )
          setLoading(false)
        }
      }
    }

    if (loading && retryCount <= maxRetries) {
      fetchAnalytics()
    }
  }, [retryCount, loading, callUrls.analyticsUrl, maxRetries])

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full blur-lg opacity-30 animate-pulse"></div>
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Processing Call Data</h2>
          <p className="text-slate-400 mb-4">Fetching analytics and call summary...</p>
          <p className="text-sm text-slate-500">
            Attempt {retryCount + 1}/{maxRetries + 1}
          </p>
        </div>
      </main>
    )
  }

  if (error || !analytics) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-600 to-orange-600 rounded-full blur-lg opacity-30"></div>
                <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-500 to-orange-500">
                  <AlertCircle className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Processing Still In Progress</h1>
            <p className="text-slate-400 mb-6">{error || "The call data is still being processed."}</p>
          </div>
          <Button
            onClick={onReset}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white h-11 font-semibold mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Start New Consultation
          </Button>
        </div>
      </main>
    )
  }

  const sentimentArray = Object.entries(analytics.sentiment).map(([key, value]) => ({
    label: key.charAt(0).toUpperCase() + key.slice(1),
    value,
    color:
      key === "positive"
        ? "bg-green-500"
        : key === "negative"
          ? "bg-red-500"
          : key === "neutral"
            ? "bg-gray-500"
            : "bg-yellow-500",
  }))

  const maxSentiment = Math.max(...sentimentArray.map((s) => s.value))

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-3 sm:p-4">
      <div className="w-full max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Form
          </button>

          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full blur-lg opacity-30 animate-pulse"></div>
                <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-500">
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">Call Complete</h1>
            <p className="text-lg text-slate-400">Here's a summary of your consultation</p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3 mb-6 sm:mb-8">
          {/* Duration Card */}
          <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Call Duration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-white">{analytics.duration.toFixed(1)}s</div>
                  <p className="text-sm text-slate-500 mt-1">Total Duration</p>
                </div>
                <div className="space-y-3 pt-4 border-t border-slate-700">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">Agent</span>
                    <span className="text-white font-semibold">{analytics.duration_category.agent.toFixed(1)}s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">Customer</span>
                    <span className="text-white font-semibold">{analytics.duration_category.human.toFixed(1)}s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">Silence</span>
                    <span className="text-white font-semibold">{analytics.duration_category.silence.toFixed(1)}s</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Events Card */}
          <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Call Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 sm:space-y-3">
                {Object.entries(analytics.events).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                    <span className="text-white font-semibold bg-slate-700/50 px-3 py-1 rounded-full text-sm">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sentiment Card */}
          <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Sentiment Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sentimentArray.map((sentiment) => (
                  <div key={sentiment.label} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-400">{sentiment.label}</span>
                      <span className="text-white font-semibold text-sm">{(sentiment.value * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-700/30 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full ${sentiment.color} transition-all duration-500`}
                        style={{
                          width: `${(sentiment.value / maxSentiment) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary Card */}
        <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Call Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">{analytics.summary}</p>
          </CardContent>
        </Card>

        {/* Keywords and Topics Grid */}
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 mb-6 sm:mb-8">
          {/* Keywords */}
          <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Keywords</CardTitle>
              <CardDescription>Key terms discussed in the call</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {analytics.keywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-500/20 border border-blue-500/50 text-blue-300 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Topics */}
          <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Topics</CardTitle>
              <CardDescription>Main topics covered</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {analytics.topics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline */}
        <Card className="border-slate-700 bg-slate-800/40 backdrop-blur-sm mb-6 sm:mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Call Timeline</CardTitle>
            <CardDescription>Detailed timeline of call events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 sm:space-y-4">
              {analytics.timeline.map((event, idx) => (
                <div key={idx} className="flex gap-3 sm:gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-blue-500 mt-1"></div>
                    {idx < analytics.timeline.length - 1 && <div className="w-0.5 h-12 sm:h-16 bg-slate-700 my-1"></div>}
                  </div>
                  <div className="pb-3 sm:pb-4">
                    <p className="text-xs sm:text-sm text-slate-500">
                      {new Date(Number.parseInt(event.timestamp) * 1000).toLocaleTimeString()}
                    </p>
                    <p className="text-white text-sm sm:text-base mt-1">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <a
            href={callUrls.recordingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border-slate-600 text-slate-200 hover:bg-slate-700/50 h-11 font-semibold bg-transparent border rounded-md transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Recording
          </a>
          <Button
            onClick={onReset}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white h-11 font-semibold"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            New Consultation
          </Button>
        </div>
      </div>
    </main>
  )
}
