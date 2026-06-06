import { useCallback, useEffect, useRef, useState } from 'react';
import type { ConnectionStatus, WebSocketMetricUpdate } from '@/types';
import { getWebSocketUrl } from '@/services/api';

const RECONNECT_DELAY_MS = 3000;
const MAX_RECONNECT_ATTEMPTS = 10;

interface UseWebSocketMetricsResult {
  liveUpdate: WebSocketMetricUpdate | null;
  connectionStatus: ConnectionStatus;
}

/**
 * Maintains a WebSocket connection to /ws/metrics with automatic reconnect.
 * Returns the latest metric payload and connection status for the UI badge.
 */
export function useWebSocketMetrics(enabled = true): UseWebSocketMetricsResult {
  const [liveUpdate, setLiveUpdate] = useState<WebSocketMetricUpdate | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  const connect = useCallback(() => {
    if (!enabled) return;

    setConnectionStatus('connecting');
    const ws = new WebSocket(getWebSocketUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      setConnectionStatus('connected');
      reconnectAttempts.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as WebSocketMetricUpdate;
        setLiveUpdate(payload);
      } catch {
        // Ignore malformed messages
      }
    };

    ws.onerror = () => {
      setConnectionStatus('error');
    };

    ws.onclose = () => {
      setConnectionStatus('disconnected');
      wsRef.current = null;

      if (enabled && reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts.current += 1;
        reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY_MS);
      }
    };
  }, [enabled]);

  useEffect(() => {
    connect();

    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { liveUpdate, connectionStatus };
}
