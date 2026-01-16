/**
 * Adapter for transcript data from backend
 * Filters and transforms chat messages for UI display
 */

export interface TranscriptMessage {
    id: string
    speaker: 'agent' | 'user'
    text: string
    timestamp: Date
    language: string
}

export function adaptTranscriptData(transcriptJson: any): TranscriptMessage[] {
    if (!transcriptJson?.items) return []

    return transcriptJson.items
        // Filter out agent_handoff and keep only messages
        .filter((item: any) =>
            item.type === 'message' && item.content && item.content.length > 0
        )
        .map((item: any) => ({
            id: item.id,
            speaker: item.role === 'assistant' ? 'agent' : 'user',
            // Content is an array, take first element
            text: Array.isArray(item.content) ? item.content[0] : item.content,
            // Use metrics.started_speaking_at if available, otherwise use created_at (not available in transcript)
            timestamp: item.metrics?.started_speaking_at
                ? new Date(item.metrics.started_speaking_at * 1000)
                : new Date(),
            language: 'en' // Language detection not in current schema
        }))
}

export function formatTimestamp(date: Date): string {
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    })
}
