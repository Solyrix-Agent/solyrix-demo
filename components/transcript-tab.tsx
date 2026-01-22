"use client"

import {
    AudioPlayerButton,
    AudioPlayerDuration,
    AudioPlayerProvider,
    AudioPlayerSpeedButtonGroup,
    AudioPlayerTime,
    useAudioPlayer,
} from "@/components/ui/audio-player"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Orb } from "@/components/ui/orb"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollingWaveform } from "@/components/ui/waveform"
import { adaptTranscriptData, formatTimestamp, type TranscriptMessage } from "@/lib/adapters/transcript-adapter"
import { Download, Headphones, MessageSquare, Pause, Play } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

interface TranscriptTabProps {
  transcriptUrl: string
  recordingUrl: string
}

interface Track {
  id: string
  name: string
  src: string
}

export default function TranscriptTab({ transcriptUrl, recordingUrl }: TranscriptTabProps) {
  return (
    <AudioPlayerProvider<Track>>
      <TranscriptTabContent transcriptUrl={transcriptUrl} recordingUrl={recordingUrl} />
    </AudioPlayerProvider>
  )
}

// Component that displays scrolling waveform animation
function WaveformPlayer() {
  const player = useAudioPlayer<Track>()

  // Generate waveform data for the animation
  const waveformData = useMemo(() =>
    Array.from({ length: 80 }, (_, i) => {
      const base = 0.3 + Math.sin(i * 0.35) * 0.2
      const variation = Math.sin(i * 0.7) * 0.15 + Math.cos(i * 0.5) * 0.12
      return Math.max(0.12, Math.min(0.85, base + variation))
    }),
    [])

  return (
    <ScrollingWaveform
      data={waveformData}
      speed={player.isPlaying ? 40 : 0}
      barCount={50}
      height={48}
      barWidth={3}
      barGap={2}
      barRadius={3}
      barColor="#93c5fd"
      fadeEdges={true}
      fadeWidth={16}
      className="w-full"
    />
  )
}



function TranscriptTabContent({ transcriptUrl, recordingUrl }: TranscriptTabProps) {
  const [messages, setMessages] = useState<TranscriptMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [audioError, setAudioError] = useState("")
  const player = useAudioPlayer<Track>()

  const recordingTrack: Track = {
    id: "recording",
    name: "Session Recording",
    src: recordingUrl
  }

  // Monitor audio player errors
  useEffect(() => {
    if (player.error) {
      const errorMessage = player.error.message || "Unknown audio error"
      const errorCode = player.error.code
      let friendlyMessage = "Failed to load audio recording. "

      switch (errorCode) {
        case 1: // MEDIA_ERR_ABORTED
          friendlyMessage += "Loading was aborted."
          break
        case 2: // MEDIA_ERR_NETWORK
          friendlyMessage += "Network error occurred."
          break
        case 3: // MEDIA_ERR_DECODE
          friendlyMessage += "Audio format not supported or file is corrupted."
          break
        case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
          friendlyMessage += "Audio source not supported or not found."
          break
        default:
          friendlyMessage += errorMessage
      }

      setAudioError(friendlyMessage)
      console.error("Audio player error:", { code: errorCode, message: errorMessage, url: recordingUrl })
    } else {
      setAudioError("")
    }
  }, [player.error, recordingUrl])

  useEffect(() => {
    const fetchData = async () => {
      let retries = 0
      const maxRetries = 300

      while (retries < maxRetries) {
        try {
          const response = await fetch(`/api/proxy?url=${encodeURIComponent(transcriptUrl)}`)
          if (response.ok) {
            const result = await response.json()
            setMessages(adaptTranscriptData(result))
            setLoading(false)
            return
          }
        } catch (err) {
          console.log("Fetch error, retrying...", err)
        }

        retries++
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }

      setError("Failed to load transcript data")
      setLoading(false)
    }

    fetchData()
  }, [transcriptUrl])

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = recordingUrl
    link.download = 'session-recording.ogg'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="flex flex-col-reverse md:grid md:grid-cols-[2fr_1fr] gap-4 sm:gap-6">
              <Card className="border border-theme-secondary bg-theme-card rounded-xl">
          <CardHeader>
            <Skeleton className="h-6 w-1/3 bg-gray-100" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 bg-gray-50" />
              ))}
            </div>
          </CardContent>
        </Card>
              <Card className="border border-theme-secondary bg-theme-card rounded-xl">
          <CardHeader>
            <Skeleton className="h-6 w-1/2 bg-gray-100" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 bg-gray-50" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
            <Card className="border border-theme-secondary bg-theme-card rounded-xl">
        <CardContent className="pt-6">
          <p className="text-red-600">{error}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col-reverse md:grid md:grid-cols-[2fr_1fr] gap-4 sm:gap-6">
      {/* Left Column: Transcript Chat */}
            <Card className="border border-theme-secondary bg-theme-card rounded-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2.5 text-theme-primary">
            <div className="p-1.5 bg-blue-50 rounded-lg">
              <MessageSquare className="w-5 h-5 text-[#5170ff]" />
            </div>
            <span>Conversation Transcript</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 sm:space-y-4 max-h-[350px] sm:max-h-[600px] overflow-y-auto pr-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.speaker === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3 sm:p-4 transition-all ${message.speaker === "agent"
                    ? "bg-[#f0f9ff] border border-[#88d4f5]/40"
                    : "bg-[#f0fdf4] border border-[#a8e6cf]/40"
                    }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs font-medium ${message.speaker === "agent" ? "text-[#5170ff]" : "text-gray-600"
                        }`}
                    >
                      {message.speaker === "agent" ? "Agent" : "Customer"}
                    </span>
                    {message.language !== "en" && (
                      <span className="text-xs px-2 py-0.5 bg-theme-secondary/50 rounded-full border border-theme-secondary text-theme-muted">
                        {message.language.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-theme-primary leading-relaxed">{message.text}</p>
                  <p className="text-[10px] sm:text-xs text-theme-muted mt-1.5 sm:mt-2">{formatTimestamp(message.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Right Column: Recording Player */}
      <Card className="border border-theme-secondary bg-theme-card rounded-xl h-fit md:sticky md:top-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2.5 text-theme-primary">
            <div className="p-1.5 bg-gray-100 rounded-lg">
              <Headphones className="w-5 h-5 text-gray-700" />
            </div>
            <span>Recording</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {audioError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{audioError}</p>
            </div>
          )}
          <div className="space-y-3 sm:space-y-4">
            {/* ElevenLabs Orb Visualization */}
            <div className="flex items-center justify-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32">
                <Orb
                  colors={["#5170ff", "#a8b8ff"]}
                  agentState={player.isPlaying ? "talking" : player.activeItem ? "listening" : null}
                  className="w-full h-full"
                />
              </div>
            </div>

            {/* Scrolling Waveform Animation */}
            <div className="px-1">
              <WaveformPlayer />
            </div>

            {/* Time Display with Play Button */}
            <div className="flex justify-between items-center text-xs text-gray-500 px-0.5">
              <AudioPlayerTime />
              <AudioPlayerButton
                item={recordingTrack}
                className="h-10 w-10 rounded-full bg-[#5170ff] hover:bg-[#3d5acc] text-white shadow-md"
              />
              <AudioPlayerDuration />
            </div>

            {/* Recording Info */}
            <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm pt-2 sm:pt-3 border-t border-theme-secondary">
              <div className="flex justify-between items-center">
                <span className="text-theme-muted">Format</span>
                <span className="font-medium text-theme-primary">OGG</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className="font-medium text-theme-primary flex items-center gap-1.5">
                  {player.isPlaying ? (
                    <><Play className="w-3.5 h-3.5 text-[#5170ff] fill-[#5170ff]" /><span>Playing</span></>
                  ) : player.activeItem ? (
                    <><Pause className="w-3.5 h-3.5 text-gray-600" /><span>Paused</span></>
                  ) : (
                    <span className="text-gray-500">Ready</span>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Speed</span>
                <AudioPlayerSpeedButtonGroup
                  speeds={[0.5, 1, 1.5, 2]}
                  className="gap-1"
                />
              </div>
            </div>

            {/* Download Button */}
            <button
              onClick={handleDownload}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-theme-secondary rounded-md hover:bg-theme-secondary/30 transition-colors text-theme-secondary"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">Download Recording</span>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
