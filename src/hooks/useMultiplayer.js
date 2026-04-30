import { useState, useRef, useEffect } from 'react';
import Peer from 'peerjs';

export const useMultiplayer = () => {
  const [peerId, setPeerId] = useState(null);
  const [connection, setConnection] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [remoteState, setRemoteState] = useState(null);
  const [peerStatus, setPeerStatus] = useState('disconnected'); // disconnected, ready, connecting, connected
  
  const peerInstance = useRef(null);
  const connInstance = useRef(null);
  
  // Callback refs to always access the latest closures
  const onReceiveActionRef = useRef(null);

  const initializePeer = (onReceiveAction) => {
    onReceiveActionRef.current = onReceiveAction;
    
    if (peerInstance.current) {
        peerInstance.current.destroy();
    }

    const peer = new Peer();
    
    peer.on('open', (id) => {
      setPeerId(id);
      setPeerStatus('ready');
    });

    peer.on('connection', (conn) => {
      // Someone connected to us! We become the host.
      connInstance.current = conn;
      setConnection(conn);
      setIsHost(true);
      setPeerStatus('connected');
      
      conn.on('data', (data) => {
        if (data.type === 'ACTION' && onReceiveActionRef.current) {
          onReceiveActionRef.current(data.action);
        }
      });
    });

    peerInstance.current = peer;
  };

  const connectToHost = (hostId) => {
    setPeerStatus('connecting');

    const doConnect = (peerToUse) => {
      const conn = peerToUse.connect(hostId);
      
      conn.on('open', () => {
        connInstance.current = conn;
        setConnection(conn);
        setIsHost(false);
        setPeerStatus('connected');
      });

      conn.on('data', (data) => {
        if (data.type === 'STATE') {
          setRemoteState(data.state);
        }
      });
    };

    if (!peerInstance.current) {
        const peer = new Peer();
        peerInstance.current = peer;
        peer.on('open', () => {
            doConnect(peer);
        });
    } else {
        doConnect(peerInstance.current);
    }
  };

  const sendState = (state) => {
    if (isHost && connInstance.current && connInstance.current.open) {
      connInstance.current.send({ type: 'STATE', state });
    }
  };

  const sendAction = (action) => {
    if (!isHost && connInstance.current && connInstance.current.open) {
      connInstance.current.send({ type: 'ACTION', action });
    }
  };

  const disconnect = () => {
     if (connInstance.current) connInstance.current.close();
     if (peerInstance.current) peerInstance.current.destroy();
     setPeerStatus('disconnected');
     setConnection(null);
  };

  return {
    peerId,
    peerStatus,
    isHost,
    remoteState,
    initializePeer,
    connectToHost,
    sendState,
    sendAction,
    disconnect
  };
};
