"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { adaptAnalyticsData, type AnalyticsData } from "@/lib/adapters/analytics-adapter"
import { BarChart3, Smile, Sparkles, Tag, Target, Timer } from "lucide-react"
import { useEffect, useState } from "react"

interface AnalyticsTabProps {
  analyticsUrl: string
}

export default function AnalyticsTab({ analyticsUrl }: AnalyticsTabProps) {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      let retries = 0
      const maxRetries = 300

      while (retries < maxRetries) {
        try {
          const response = await fetch(`/api/proxy?url=${encodeURIComponent(analyticsUrl)}`)
          if (response.ok) {
            const result = await response.json()
            setData(adaptAnalyticsData(result))
            setLoading(false)
            return
          }
        } catch (err) {
          console.log("Fetch error, retrying...", err)
        }

        retries++
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }

      setError("Failed to load analytics data")
      setLoading(false)
    }

    fetchData()
  }, [analyticsUrl])

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border border-gray-100 bg-white rounded-xl">
            <CardHeader>
              <Skeleton className="h-6 w-1/2 bg-gray-100 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 bg-gray-50 rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
            <Card className="border border-theme-secondary bg-theme-card rounded-xl">
        <CardContent className="pt-6">
          <p className="text-red-500">{error}</p>
        </CardContent>
      </Card>
    )
  }

  if (!data) return null

  const totalDuration = data.duration.total
  const humanPercent = (data.duration.human / totalDuration) * 100
  const agentPercent = (data.duration.agent / totalDuration) * 100
  const silencePercent = (data.duration.silence / totalDuration) * 100

  // Pastel color palette
  const pastelColors = {
    mint: "#a8e6cf",      // Positive/Customer
    blue: "#88d4f5",      // Agent/Info
    coral: "#ffb3b3",     // Negative
    yellow: "#ffeaa7",    // Warning/Neutral
    lavender: "#c5a8ff",  // Accent
    gray: "#e8e8e8",      // Silence
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Duration Breakdown */}
      <Card className="border border-theme-secondary bg-theme-card rounded-xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 sm:gap-2.5 text-theme-primary text-sm sm:text-base font-semibold">
            <div className="p-1.5 bg-[#e8ecff] rounded-lg">
              <Timer className="w-4 h-4 text-[#5170ff]" />
            </div>
            Duration Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Horizontal Segmented Bar - Pastel Style */}
            <div className="w-full h-6 sm:h-8 flex rounded-full overflow-hidden bg-gray-100">
              <div
                className="flex items-center justify-center text-gray-700 text-xs font-medium transition-all"
                style={{ width: `${humanPercent}%`, backgroundColor: pastelColors.mint }}
              >
                {humanPercent > 15 && `${Math.round(humanPercent)}%`}
              </div>
              <div
                className="flex items-center justify-center text-gray-700 text-xs font-medium transition-all"
                style={{ width: `${agentPercent}%`, backgroundColor: pastelColors.blue }}
              >
                {agentPercent > 15 && `${Math.round(agentPercent)}%`}
              </div>
              <div
                className="flex items-center justify-center text-gray-500 text-xs font-medium transition-all"
                style={{ width: `${silencePercent}%`, backgroundColor: pastelColors.gray }}
              >
                {silencePercent > 15 && `${Math.round(silencePercent)}%`}
              </div>
            </div>

            {/* Legend - Clean Style */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-center gap-2 sm:gap-6 text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.mint }}></div>
                <span className="text-theme-muted">Customer</span>
                <span className="text-theme-primary font-medium">{Math.round(data.duration.human)}s</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.blue }}></div>
                <span className="text-theme-muted">Agent</span>
                <span className="text-theme-primary font-medium">{Math.round(data.duration.agent)}s</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.gray }}></div>
                <span className="text-theme-muted">Silence</span>
                <span className="text-theme-primary font-medium">{Math.round(data.duration.silence)}s</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Event Types & Sentiment */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
        {/* Event Types */}
        <Card className="border border-theme-secondary bg-theme-card rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 sm:gap-2.5 text-theme-primary text-sm sm:text-base font-semibold">
              <div className="p-1.5 bg-[#e8ecff] rounded-lg">
                <BarChart3 className="w-4 h-4 text-[#5170ff]" />
              </div>
              Event Types
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 sm:space-y-3">
              {Object.entries(data.events).map(([type, count], index) => {
                const maxCount = Math.max(...Object.values(data.events))
                const percentage = (count / maxCount) * 100
                const barColors = [pastelColors.mint, pastelColors.blue, pastelColors.lavender, pastelColors.yellow]

                return (
                  <div key={type} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize text-theme-muted">{type.replace(/_/g, " ")}</span>
                      <span className="font-medium text-theme-primary">{count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: barColors[index % barColors.length]
                        }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Customer Sentiment - Matching Reference Image Style */}
        <Card className="border border-theme-secondary bg-theme-card rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 sm:gap-2.5 text-theme-primary text-sm sm:text-base font-semibold">
              <div className="p-1.5 bg-[#e8f5e9] rounded-lg">
                <Smile className="w-4 h-4 text-[#66bb6a]" />
              </div>
              Customer Sentiment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.coral }}></div>
                <span className="text-theme-muted text-sm">Frustrated</span>
                <span className="text-theme-primary font-semibold ml-auto">{data.sentiment.frustration}%</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.yellow }}></div>
                <span className="text-theme-muted text-sm">Neutral</span>
                <span className="text-theme-primary font-semibold ml-auto">{data.sentiment.neutral}%</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.blue }}></div>
                <span className="text-theme-muted text-sm">Satisfied</span>
                <span className="text-theme-primary font-semibold ml-auto">{data.sentiment.positive}%</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pastelColors.mint }}></div>
                <span className="text-theme-muted text-sm">Very Satisfied</span>
                <span className="text-theme-primary font-semibold ml-auto">{Math.max(0, 100 - data.sentiment.positive - data.sentiment.neutral - data.sentiment.negative)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Keywords & Topics */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
        {/* Keywords */}
        <Card className="border border-theme-secondary bg-theme-card rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 sm:gap-2.5 text-theme-primary text-sm sm:text-base font-semibold">
              <div className="p-1.5 bg-[#e8ecff] rounded-lg">
                <Tag className="w-4 h-4 text-[#5170ff]" />
              </div>
              Keywords
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.keywords.map((keyword, index) => {
                const keywordColors = [
                  { bg: "#e8f5e9", text: "#2e7d32" },  // Mint
                  { bg: "#e3f2fd", text: "#1565c0" },  // Blue
                  { bg: "#f3e5f5", text: "#7b1fa2" },  // Lavender
                  { bg: "#fff8e1", text: "#f57f17" },  // Yellow
                  { bg: "#fce4ec", text: "#c2185b" },  // Pink
                  { bg: "#e8ecff", text: "#5170ff" },  // Brand
                ]
                const color = keywordColors[index % keywordColors.length]
                return (
                  <div
                    key={index}
                    className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-medium transition-transform hover:scale-105"
                    style={{ backgroundColor: color.bg, color: color.text }}
                  >
                    {keyword}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Topics */}
        <Card className="border border-theme-secondary bg-theme-card rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 sm:gap-2.5 text-theme-primary text-sm sm:text-base font-semibold">
              <div className="p-1.5 bg-[#fff8e1] rounded-lg">
                <Target className="w-4 h-4 text-[#f59e0b]" />
              </div>
              Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.topics.map((topic, index) => {
                const topicColors = [
                  { border: "#a8e6cf", bg: "#f0fdf4" },  // Mint
                  { border: "#88d4f5", bg: "#f0f9ff" },  // Blue
                  { border: "#c5a8ff", bg: "#faf5ff" },  // Lavender
                  { border: "#ffeaa7", bg: "#fefce8" },  // Yellow
                ]
                const color = topicColors[index % topicColors.length]
                return (
                  <div
                    key={index}
                    className="p-2 sm:p-3 rounded-lg text-gray-700 text-xs sm:text-sm border-l-4 transition-all hover:translate-x-1"
                    style={{ borderLeftColor: color.border, backgroundColor: color.bg }}
                  >
                    {topic}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Summary */}
      <Card className="border border-[#5170ff]/30 bg-[#5170ff]/5 rounded-xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 sm:gap-2.5 text-gray-800 text-sm sm:text-base font-semibold">
            <div className="p-1.5 bg-[#e8ecff] rounded-lg">
              <Sparkles className="w-4 h-4 text-[#5170ff]" />
            </div>
            AI Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-theme-secondary text-sm sm:text-base leading-relaxed">{data.summary}</p>
        </CardContent>
      </Card>
    </div>
  )
}
