const roomStatuses = new Map<string, { status: string; duration?: number; timestamp: number }>()

setInterval(() => {
    const oneHourAgo = Date.now() - 60 * 60 * 1000
    for (const [roomName, data] of roomStatuses.entries()) {
        if (data.timestamp < oneHourAgo) {
            roomStatuses.delete(roomName)
        }
    }
}, 5 * 60 * 1000)

export function setRoomStatus(roomName: string, status: string, duration?: number) {
    roomStatuses.set(roomName, { status, duration, timestamp: Date.now() })
}

export function getRoomStatus(roomName: string) {
    return roomStatuses.get(roomName)
}
