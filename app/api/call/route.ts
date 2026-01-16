import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()

        const response = await fetch("https://solyrix-backend-746597987283.us-central1.run.app/call", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "*/*",
            },
            body: JSON.stringify(body),
        })

        if (!response.ok) {
            const errorText = await response.text()
            console.error("Backend error:", response.status, errorText)
            return NextResponse.json(
                { error: `Backend error: ${response.status} ${response.statusText}`, details: errorText },
                { status: response.status }
            )
        }

        const result = await response.json()
        return NextResponse.json(result)
    } catch (error) {
        console.error("Call initiation error:", error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to initiate call" },
            { status: 500 }
        )
    }
}
