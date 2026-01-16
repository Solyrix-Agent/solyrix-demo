/**
 * Adapter for report/flow data from backend
 * Transforms raw event log into intelligent, compressed conversation flow graph
 * 
 * Philosophy: NFA-style linear node chain
 * - Each node = one meaningful conversational moment
 * - Events are compressed, not displayed raw
 * - System noise is filtered out
 */

export interface FlowNode {
    id: string
    type: 'agent' | 'user' | 'system'
    label: string
    message: string
    timestamp: Date
    endTimestamp?: Date
    sourceEvents: any[] // Raw events attached for hover details
    metadata?: {
        interrupted?: boolean
        language?: string
        confidence?: number
    }
}

/**
 * Compress raw events into meaningful conversation nodes
 * This is the intelligence layer - aggressive abstraction
 */
export function adaptReportToFlow(reportJson: any): FlowNode[] {
    if (!reportJson?.events) return []

    const nodes: FlowNode[] = []
    const events = reportJson.events

    // Track conversation items we've already processed
    const processedItemIds = new Set<string>()

    // Rule 1: Find all conversation_item_added events (primary node creators)
    const conversationEvents = events.filter(
        (e: any) => e.type === 'conversation_item_added' && e.item?.type === 'message'
    )

    conversationEvents.forEach((event: any, index: number) => {
        const item = event.item
        if (processedItemIds.has(item.id)) return

        const isAgent = item.role === 'assistant'
        const isUser = item.role === 'user'

        // Extract message content (it's an array)
        const messageContent = Array.isArray(item.content) ? item.content[0] : item.content

        // Skip empty or meaningless messages like "."
        if (!messageContent || messageContent.trim() === '.' || messageContent.trim().length === 0) {
            processedItemIds.add(item.id)
            return
        }

        // Create human-readable label
        let label = ''
        if (isAgent) {
            // Summarize agent message
            if (messageContent.includes('Namaste') || messageContent.includes('speaking')) {
                label = 'Greets customer and offers help'
            } else if (messageContent.includes('date and time')) {
                label = 'Asks for booking details'
            } else if (messageContent.includes('confirm')) {
                label = 'Confirms availability and asks for confirmation'
            } else if (messageContent.includes('welcome')) {
                label = 'Confirms reservation'
            } else if (messageContent.includes('great day')) {
                label = 'Closes conversation'
            } else {
                label = messageContent.substring(0, 50) + (messageContent.length > 50 ? '...' : '')
            }
        } else if (isUser) {
            // Summarize user message
            if (messageContent.includes('आवाज') || messageContent.includes('hear')) {
                label = 'Confirms they can hear the agent'
            } else if (messageContent.includes('टेबल') || messageContent.includes('table')) {
                label = 'Requests table booking'
            } else if (messageContent.includes('14th') || messageContent.includes('जनवरी')) {
                label = 'Provides date and time'
            } else if (messageContent.includes('confirm')) {
                label = 'Confirms booking'
            } else if (messageContent.includes('Thank you')) {
                label = 'Says thank you'
            } else {
                label = messageContent.substring(0, 50) + (messageContent.length > 50 ? '...' : '')
            }
        }

        // Create node
        const node: FlowNode = {
            id: item.id,
            type: isAgent ? 'agent' : 'user',
            label,
            message: messageContent,
            timestamp: new Date(item.created_at * 1000),
            endTimestamp: item.metrics?.stopped_speaking_at
                ? new Date(item.metrics.stopped_speaking_at * 1000)
                : undefined,
            sourceEvents: [event],
            metadata: {
                interrupted: item.interrupted,
                language: detectLanguage(messageContent)
            }
        }

        nodes.push(node)
        processedItemIds.add(item.id)
    })

    // Rule 4: Add system lifecycle nodes (start and end)
    const systemNodes: FlowNode[] = []

    // Find first speech_created or agent_state_changed to mark call start
    const firstEvent = events.find((e: any) =>
        e.type === 'speech_created' || e.type === 'agent_state_changed'
    )
    if (firstEvent && nodes.length > 0) {
        systemNodes.push({
            id: 'system_start',
            type: 'system',
            label: 'Call initiated',
            message: 'AI agent session started',
            timestamp: new Date(firstEvent.created_at * 1000),
            sourceEvents: [firstEvent]
        })
    }

    // Find close event to mark call end
    const closeEvent = events.find((e: any) => e.type === 'close')
    if (closeEvent && nodes.length > 0) {
        systemNodes.push({
            id: 'system_end',
            type: 'system',
            label: 'Call ended',
            message: `Session closed: ${closeEvent.reason || 'normal'}`,
            timestamp: new Date(closeEvent.created_at * 1000),
            sourceEvents: [closeEvent]
        })
    }

    // Merge and sort all nodes by timestamp
    const allNodes = [...systemNodes.slice(0, 1), ...nodes, ...systemNodes.slice(1)]
    allNodes.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

    return allNodes
}

/**
 * Detect language from content (simple heuristic)
 */
function detectLanguage(text: string): string {
    // Check for Devanagari script (Hindi)
    const devanagariPattern = /[\u0900-\u097F]/
    if (devanagariPattern.test(text)) {
        return 'hi' // Hindi
    }
    return 'en' // English
}

/**
 * Calculate call duration from nodes
 */
export function getCallDuration(reportJson: any): { minutes: number; seconds: number } {
    if (!reportJson?.events || reportJson.events.length === 0) {
        return { minutes: 0, seconds: 0 }
    }

    const events = reportJson.events
    const firstEvent = events[0]
    const lastEvent = events[events.length - 1]

    const totalSeconds = Math.round(lastEvent.created_at - firstEvent.created_at)

    return {
        minutes: Math.floor(totalSeconds / 60),
        seconds: totalSeconds % 60
    }
}

export function getCallSummary(reportJson: any): string {
    // Summary is not in report JSON, comes from analytics
    return ''
}
