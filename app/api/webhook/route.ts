import { NextRequest, NextResponse } from 'next/server'
import { setRoomStatus } from '../room-status'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()

        console.log('Webhook received:', JSON.stringify(body, null, 2))

        switch (body.event) {
            case 'room_finished':
                await handleRoomFinished(body)
                break

            default:
                console.log('Unknown event type:', body.event)
                break
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Webhook error:', error)
        return NextResponse.json(
            { error: 'Invalid webhook payload' },
            { status: 400 }
        )
    }
}

async function handleRoomFinished(data: any) {
    const { room, duration } = data

    console.log(`🔔 Room ${room.name} finished - Duration: ${duration}s`)

    // Update room status to finished
    setRoomStatus(room.name, 'finished', duration)
}
