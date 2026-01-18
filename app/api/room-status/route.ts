import { NextRequest, NextResponse } from 'next/server'
import { getRoomStatus } from '../room-status'

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams
    const roomName = searchParams.get('roomName')

    if (!roomName) {
        return NextResponse.json(
            { error: 'roomName parameter required' },
            { status: 400 }
        )
    }

    const status = getRoomStatus(roomName)

    if (!status) {
        return NextResponse.json({ status: 'in_progress' })
    }

    return NextResponse.json(status)
}
