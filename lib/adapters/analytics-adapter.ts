/**
 * Adapter for analytics data from backend
 * Transforms raw analytics metrics into UI-friendly format
 */

export interface AnalyticsData {
    duration: {
        human: number
        agent: number
        silence: number
        total: number
    }
    events: Record<string, number>
    sentiment: {
        positive: number
        negative: number
        neutral: number
        frustration: number
    }
    keywords: string[]
    topics: string[]
    summary: string
    timeline?: Array<{
        timestamp: string
        description: string
    }>
}

export function adaptAnalyticsData(analyticsJson: any): AnalyticsData {
    return {
        duration: {
            human: analyticsJson?.duration_category?.human || 0,
            agent: analyticsJson?.duration_category?.agent || 0,
            silence: analyticsJson?.duration_category?.silence || 0,
            total: analyticsJson?.duration || 0
        },
        events: analyticsJson?.events || {},
        sentiment: {
            // Convert decimals to percentages
            positive: Math.round((analyticsJson?.sentiment?.positive || 0) * 100),
            negative: Math.round((analyticsJson?.sentiment?.negative || 0) * 100),
            neutral: Math.round((analyticsJson?.sentiment?.neutral || 0) * 100),
            frustration: Math.round((analyticsJson?.sentiment?.frustration || 0) * 100)
        },
        keywords: analyticsJson?.keywords || [],
        topics: analyticsJson?.topics || [],
        summary: analyticsJson?.summary || 'No summary available',
        timeline: analyticsJson?.timeline || undefined
    }
}
