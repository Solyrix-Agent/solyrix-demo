"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { adaptReportToFlow, getCallDuration, type FlowNode } from "@/lib/adapters/report-adapter"
import { AlertTriangle, Bot, Check, Clock, Hash, Radio, User, Zap } from "lucide-react"
import { useEffect, useState } from "react"

interface FlowTabProps {
  reportUrl: string
}

export default function FlowTab({ reportUrl }: FlowTabProps) {
  const [flowNodes, setFlowNodes] = useState<FlowNode[]>([])
  const [duration, setDuration] = useState({ minutes: 0, seconds: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      let retries = 0
      const maxRetries = 300

      while (retries < maxRetries) {
        try {
          const response = await fetch(`/api/proxy?url=${encodeURIComponent(reportUrl)}`)
          if (response.ok) {
            const result = await response.json()
            // Use adapter to compress events into nodes
            setFlowNodes(adaptReportToFlow(result))
            setDuration(getCallDuration(result))
            setLoading(false)
            return
          }
        } catch (err) {
          console.log("Fetch error, retrying...", err)
        }

        retries++
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }

      setError("Failed to load flow data")
      setLoading(false)
    }

    fetchData()
  }, [reportUrl])

  if (loading) {
    return (
      <Card className="border border-theme-secondary bg-theme-card rounded-xl">
        <CardHeader>
          <CardTitle className="text-theme-primary">Conversation Flow</CardTitle>
          <CardDescription>Loading conversation timeline...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-10 h-10 rounded-full bg-gray-100" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3 bg-gray-100" />
                  <Skeleton className="h-3 w-2/3 bg-gray-50" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border border-theme-secondary bg-theme-card rounded-xl">
        <CardContent className="pt-6">
          <p className="text-red-400">{error}</p>
        </CardContent>
      </Card>
    )
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'agent':
        return <Bot className="w-5 h-5 text-[#5170ff]" />
      case 'user':
        return <User className="w-5 h-5 text-gray-600" />
      case 'system':
        return <Zap className="w-5 h-5 text-gray-400" />
      default:
        return null
    }
  }

  const getNodeStyle = (type: string) => {
    switch (type) {
      case 'agent':
        return 'border-[#88d4f5]/50 bg-[#88d4f5]/10'  // Soft blue
      case 'user':
        return 'border-[#a8e6cf]/50 bg-[#a8e6cf]/10'  // Mint green
      case 'system':
        return 'border-[#c5a8ff]/50 bg-[#c5a8ff]/10'  // Lavender
      default:
        return 'border-theme-secondary bg-theme-card'
    }
  }

  return (
    <Card className="border border-theme-secondary bg-theme-card rounded-xl">
      <CardHeader>
        <CardTitle className="text-theme-primary">Conversation Flow</CardTitle>
        <CardDescription>
          {duration.minutes > 0 || duration.seconds > 0
            ? `Call duration: ${duration.minutes}m ${duration.seconds}s • ${flowNodes.length} nodes`
            : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Linear Node Graph */}
          <div className="relative pl-10 sm:pl-12">
            {flowNodes && flowNodes.length > 0 ? (
              flowNodes.map((node, index) => (
                <div
                  key={node.id}
                  className="pb-8 relative last:pb-0"
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Node Icon */}
                  <div className={`absolute -left-10 sm:-left-12 top-1 w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center shadow-sm ${getNodeStyle(node.type)}`}>
                    {getNodeIcon(node.type)}
                  </div>

                  {/* Connector Line */}
                  {index < flowNodes.length - 1 && (
                    <div className="absolute -left-6 sm:-left-7 top-10 sm:top-12 w-0.5 h-10 sm:h-12 bg-gray-200"></div>
                  )}

                  {/* Node Card */}
                  <div className={`border rounded-md p-3 sm:p-4 transition-all duration-200 ${hoveredNode === node.id
                    ? 'shadow-lg scale-[1.02] bg-theme-tertiary'
                    : getNodeStyle(node.type)
                    }`}>
                    {/* Node Label (always visible) */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-xs font-medium text-[#5170ff] uppercase">
                            {node.type === 'agent' ? 'Agent' : node.type === 'user' ? 'Customer' : 'System'}
                          </p>
                          {node.metadata?.language && node.metadata.language !== 'en' && (
                            <span className="text-xs px-2 py-0.5 bg-theme-secondary/50 rounded-full border border-theme-secondary text-theme-muted">
                              {node.metadata.language.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-theme-primary line-clamp-2 sm:line-clamp-none">{node.label}</p>
                      </div>
                      <p className="text-xs text-gray-500 whitespace-nowrap ml-4">
                        {formatTime(node.timestamp)}
                      </p>
                    </div>

                    {/* Hover Details - Compact Design */}
                    {hoveredNode === node.id && (
                      <div className="mt-3 pt-3 border-t border-theme-secondary animate-fadeInUp">
                        {/* Raw Message */}
                        <p className="text-[11px] text-theme-muted leading-relaxed bg-theme-secondary/30 px-2 py-1.5 rounded-md mb-2 italic">{node.message}</p>

                        {/* Compact Info Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 sm:gap-x-3 gap-y-1.5 text-[10px] mb-2">
                          <div className="flex items-center gap-1">
                            <Radio className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-500">Event:</span>
                            <span className="text-gray-700 font-medium truncate">item_added</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-500">Created:</span>
                            <span className="text-gray-700 font-mono">{formatTime(node.timestamp)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {node.metadata?.interrupted ? (
                              <><AlertTriangle className="w-3 h-3 text-amber-500" /><span className="text-amber-600 font-medium">Interrupted</span></>
                            ) : (
                              <><Check className="w-3 h-3 text-emerald-500" /><span className="text-emerald-600 font-medium">Complete</span></>
                            )}
                          </div>
                        </div>

                        {/* Duration Row (if available) */}
                        {node.endTimestamp && (
                          <div className="flex items-center gap-3 text-[10px] bg-gray-50/50 px-2 py-1 rounded mb-2">
                            <span className="text-gray-500">Duration:</span>
                            <span className="text-gray-800 font-semibold">
                              {((node.endTimestamp.getTime() - node.timestamp.getTime()) / 1000).toFixed(2)}s
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="text-gray-500">Started:</span>
                            <span className="text-gray-600 font-mono">{formatTime(node.timestamp)}</span>
                            <span className="text-gray-400">→</span>
                            <span className="text-gray-600 font-mono">{formatTime(node.endTimestamp)}</span>
                          </div>
                        )}

                        {/* Footer: IDs & Events */}
                        <div className="flex items-center justify-between text-[10px] pt-2 border-t border-theme-secondary">
                          <div className="flex items-center gap-1 text-gray-400">
                            <Hash className="w-3 h-3" />
                            <span className="font-mono truncate max-w-[120px]">{node.id}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">{node.type}</span>
                            <span className="text-gray-300">•</span>
                            <span className="text-gray-500">{node.sourceEvents.length} events</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-600">No flow data available</p>
            )}
          </div>

          {/* Legend */}
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-theme-secondary">
            <p className="text-xs text-gray-500 mb-2 sm:mb-3">Hover over any node to see raw event details</p>
            <div className="flex flex-wrap gap-3 sm:gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#f0f9ff] border-2 border-[#88d4f5]"></div>
                <span className="text-gray-600">Agent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#f0fdf4] border-2 border-[#a8e6cf]"></div>
                <span className="text-gray-600">Customer</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#faf5ff] border-2 border-[#c5a8ff]"></div>
                <span className="text-gray-600">System</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
