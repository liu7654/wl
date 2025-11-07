const HEARTBEAT_INTERVAL = 30000;

// Lightweight websocket wrapper to push permission updates without manual refresh.

export class PermissionSocket {
  constructor({ url, token, onMessage, onError }) {
    this.url = url;
    this.token = token;
    this.onMessage = onMessage;
    this.onError = onError;
    this.heartbeatTimer = null;
    this.socket = null;
  }

  connect() {
    if (!this.url || typeof WebSocket === 'undefined') return;
    this.socket = new WebSocket(`${this.url}?token=${encodeURIComponent(this.token || '')}`);
    this.socket.onopen = () => {
      this.startHeartbeat();
    };
    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.onMessage?.(data);
      } catch (error) {
        console.error('WebSocket message parse failed', error);
      }
    };
    this.socket.onclose = () => {
      this.stopHeartbeat();
      this.reconnect();
    };
    this.socket.onerror = (error) => {
      this.onError?.(error);
      this.socket.close();
    };
  }

  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      }
    }, HEARTBEAT_INTERVAL);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  reconnect() {
    this.stop();
    // simple backoff
    setTimeout(() => this.connect(), 5000);
  }

  updateToken(token) {
    this.token = token;
  }

  stop() {
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.onerror = null;
      this.socket.onclose = null;
      this.socket.close();
      this.socket = null;
    }
  }
}
