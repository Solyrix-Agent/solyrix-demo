import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams
    const url = searchParams.get('url')

    if (!url) {
        return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
    }

    try {
        // Get Range header from the incoming request
        const range = request.headers.get('range')

        // Prepare headers for the upstream request
        const upstreamHeaders: HeadersInit = {}
        if (range) {
            upstreamHeaders['Range'] = range
        }

        const response = await fetch(url, {
            headers: upstreamHeaders
        })

        if (!response.ok && response.status !== 206) {
            return NextResponse.json(
                { error: `Failed to fetch: ${response.statusText}` },
                { status: response.status }
            )
        }

        const contentType = response.headers.get('content-type') || ''

        // Handle JSON responses
        if (contentType.includes('application/json')) {
            const data = await response.json()
            return NextResponse.json(data, {
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type',
                },
            })
        }

        // Handle binary responses (audio, video, images, etc.)
        const buffer = await response.arrayBuffer()

        // Get important headers from the original response
        const contentLength = response.headers.get('content-length')
        const contentRange = response.headers.get('content-range')
        const acceptRanges = response.headers.get('accept-ranges')

        const headers: HeadersInit = {
            'Content-Type': contentType,
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Range',
            'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
            'Cache-Control': 'public, max-age=3600',
        }

        // Add Content-Length if available (critical for audio/video duration)
        if (contentLength) {
            headers['Content-Length'] = contentLength
        }

        // Add Content-Range if this is a partial response
        if (contentRange) {
            headers['Content-Range'] = contentRange
        }

        // Add Accept-Ranges if available (critical for seeking)
        if (acceptRanges) {
            headers['Accept-Ranges'] = acceptRanges
        } else {
            // Default to bytes for audio/video
            headers['Accept-Ranges'] = 'bytes'
        }

        // Return with appropriate status code
        const status = response.status === 206 ? 206 : 200
        return new NextResponse(buffer, { status, headers })
    } catch (error) {
        console.error('Proxy error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch data' },
            { status: 500 }
        )
    }
}

export async function OPTIONS() {
    return new NextResponse(null, {
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        },
    })
}
