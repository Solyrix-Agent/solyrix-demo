import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const response = await fetch(`${process.env.BASE_URL}/getcalllogs`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        })

        if (!response.ok) {
            return NextResponse.json(
                { error: `Backend error: ${response.status}` },
                { status: response.status }
            )
        }

        const data = await response.json()
        return NextResponse.json(data)
    } catch (error) {
        console.error('Error fetching call logs:', error)
        return NextResponse.json(
            { error: "Failed to fetch call logs" },
            { status: 500 }
        )
    }
}
