import * as Y from 'yjs';
import type { TexidorDocument } from '../core/types';

export interface CollabPeer {
  id: string;
  name: string;
  color: string;
  activeBlockId: string | null;
  lastSeen: number;
}

export interface CollaborationConfig {
  roomId: string;
  userName?: string;
  userColor?: string;
  /** Optional WebSocket URL for production multiplayer sync */
  wsUrl?: string;
}

type SyncCallback = (doc: TexidorDocument) => void;
type PeersCallback = (peers: CollabPeer[]) => void;

const PEER_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'];

export class CollaborationManager {
  public readonly ydoc: Y.Doc;
  public readonly selfPeer: CollabPeer;
  private readonly roomId: string;
  private channel: BroadcastChannel | null = null;
  private socket: WebSocket | null = null;
  private readonly peers = new Map<string, CollabPeer>();
  private readonly syncListeners = new Set<SyncCallback>();
  private readonly peerListeners = new Set<PeersCallback>();
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private applyingRemote = false;

  constructor(config: CollaborationConfig) {
    this.roomId = config.roomId;
    this.ydoc = new Y.Doc();
    const id = `peer_${Math.random().toString(36).slice(2, 8)}`;
    this.selfPeer = {
      id,
      name: config.userName || `User-${id.slice(-4).toUpperCase()}`,
      color: config.userColor || PEER_COLORS[Math.floor(Math.random() * PEER_COLORS.length)],
      activeBlockId: null,
      lastSeen: Date.now(),
    };
    this.peers.set(this.selfPeer.id, this.selfPeer);

    this.ydoc.on('update', (update: Uint8Array, origin: unknown) => {
      if (origin === 'remote') return;
      this.broadcastUpdate(update);
    });

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`texidorgl-room:${this.roomId}`);
      this.channel.onmessage = (ev) => this.handleMessage(ev.data);
    }

    if (config.wsUrl && typeof WebSocket !== 'undefined') {
      try {
        this.socket = new WebSocket(config.wsUrl);
        this.socket.onmessage = (ev) => {
          try {
            this.handleMessage(JSON.parse(String(ev.data)));
          } catch {
            // Ignore malformed socket frames
          }
        };
      } catch {
        // Ignore offline ws connection errors
      }
    }

    this.broadcastPresence();
    this.heartbeatTimer = setInterval(() => {
      this.prunePeers();
      this.broadcastPresence();
    }, 3000);
  }

  private broadcastUpdate(update: Uint8Array): void {
    const msg = {
      type: 'yjs-update',
      sender: this.selfPeer.id,
      payload: Array.from(update),
    };
    this.channel?.postMessage(msg);
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(msg));
    }
  }

  private broadcastPresence(): void {
    this.selfPeer.lastSeen = Date.now();
    const msg = {
      type: 'presence',
      peer: this.selfPeer,
    };
    this.channel?.postMessage(msg);
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(msg));
    }
  }

  private handleMessage(data: unknown): void {
    if (!data || typeof data !== 'object') return;
    const msg = data as Record<string, unknown>;

    if (msg.type === 'yjs-update' && msg.sender !== this.selfPeer.id && Array.isArray(msg.payload)) {
      this.applyingRemote = true;
      try {
        const update = new Uint8Array(msg.payload as number[]);
        Y.applyUpdate(this.ydoc, update, 'remote');
        const yText = this.ydoc.getText('document-json');
        const raw = yText.toString();
        if (raw) {
          const parsed = JSON.parse(raw) as TexidorDocument;
          for (const cb of this.syncListeners) cb(parsed);
        }
      } catch {
        // Ignore partial frames
      } finally {
        this.applyingRemote = false;
      }
    }

    if (msg.type === 'presence' && msg.peer && typeof msg.peer === 'object') {
      const peer = msg.peer as CollabPeer;
      if (peer.id !== this.selfPeer.id) {
        this.peers.set(peer.id, { ...peer, lastSeen: Date.now() });
        this.emitPeers();
      }
    }
  }

  private prunePeers(): void {
    const now = Date.now();
    let changed = false;
    for (const [id, peer] of this.peers.entries()) {
      if (id !== this.selfPeer.id && now - peer.lastSeen > 10000) {
        this.peers.delete(id);
        changed = true;
      }
    }
    if (changed) this.emitPeers();
  }

  private emitPeers(): void {
    const list = Array.from(this.peers.values());
    for (const cb of this.peerListeners) cb(list);
  }

  public pushDocument(doc: TexidorDocument): void {
    if (this.applyingRemote) return;
    const json = JSON.stringify(doc);
    this.ydoc.transact(() => {
      const yText = this.ydoc.getText('document-json');
      if (yText.toString() !== json) {
        yText.delete(0, yText.length);
        yText.insert(0, json);
      }
    }, 'local');
  }

  public setActiveBlock(blockId: string | null): void {
    this.selfPeer.activeBlockId = blockId;
    this.broadcastPresence();
  }

  public onRemoteSync(cb: SyncCallback): () => void {
    this.syncListeners.add(cb);
    return () => this.syncListeners.delete(cb);
  }

  public onPeersChange(cb: PeersCallback): () => void {
    this.peerListeners.add(cb);
    cb(Array.from(this.peers.values()));
    return () => this.peerListeners.delete(cb);
  }

  public getPeers(): CollabPeer[] {
    return Array.from(this.peers.values());
  }

  public dispose(): void {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    this.channel?.close();
    this.socket?.close();
    this.ydoc.destroy();
  }
}
