import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()

        const response = await fetch(`${process.env.BASE_URL}/call`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "*/*",
            },
            body: JSON.stringify(body),
        })

        if (!response.ok) {
            let errorData;
            try {
                errorData = await response.json();
            } catch (e) {
                errorData = { details: await response.text() };
            }

            return NextResponse.json(
                {
                    error: errorData.message || errorData.error || `Backend error: ${response.status}`,
                    details: errorData
                },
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
