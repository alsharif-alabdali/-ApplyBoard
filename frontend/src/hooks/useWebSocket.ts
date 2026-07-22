import { useEffect, useRef } from 'react'

export function useWebSocket(boardId: number | null, onMessage: (data: any) => void) {
  const callbackRef = useRef(onMessage)
  callbackRef.current = onMessage

  useEffect(() => {
    if (!boardId) return

    const wsBase = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'
    const socket = new WebSocket(`${wsBase}/ws/board/${boardId}`)

    socket.onmessage = (event) => {
      try {
        callbackRef.current(JSON.parse(event.data))
      } catch {
        // ignore malformed messages
      }
    }

    return () => socket.close()
  }, [boardId])
}
