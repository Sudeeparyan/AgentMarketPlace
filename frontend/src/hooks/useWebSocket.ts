import { useEffect, useRef, useCallback, useState } from 'react'
import { useAppSelector } from '@/store/hooks'

type WsMessage = {
  type: string
  [key: string]: any
}

export function useWebSocket() {
  const user = useAppSelector((s) => s.auth.user)
  const wsRef = useRef<WebSocket | null>(null)
  const [lastMessage, setLastMessage] = useState<WsMessage | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!user?.id) return

    const ws = new WebSocket(`ws://localhost:8000/ws/${user.id}`)

    ws.onopen = () => {
      setIsConnected(true)
      // Heartbeat
      const interval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }))
        }
      }, 30000)
      ws.addEventListener('close', () => clearInterval(interval))
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type !== 'pong') {
          setLastMessage(data)
        }
      } catch { /* ignore */ }
    }

    ws.onclose = () => setIsConnected(false)
    ws.onerror = () => setIsConnected(false)

    wsRef.current = ws

    return () => {
      ws.close()
      wsRef.current = null
    }
  }, [user?.id])

  const send = useCallback((data: WsMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  return { lastMessage, isConnected, send }
}
