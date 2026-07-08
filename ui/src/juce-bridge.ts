/**
 * JUCE <-> React communication bridge.
 *
 * JUCE's WebBrowserComponent exposes a native messaging channel.
 * This module provides typed helpers for sending messages to C++ and
 * receiving callbacks from C++.
 */

export type JuceMessage = {
  type: string;
  payload?: unknown;
};

type MessageCallback = (message: JuceMessage) => void;

// ─── Sending messages to JUCE ────────────────────────────────────────────────

/**
 * Send a typed JSON message to the JUCE backend.
 * JUCE receives this via WebBrowserComponent::handleAsyncUpdate /
 * pageAboutToLoad, or via a custom native function registered with
 * registerNativeFunction.
 */
export function sendToJuce(message: JuceMessage): void {
  const json = JSON.stringify(message);

  // JUCE 7+ WebBrowserComponent native function bridge
  if (typeof window.__JUCE__ !== 'undefined') {
    window.__JUCE__!.postMessage(json);
    return;
  }

  // macOS WebKit fallback
  const handler = window.webkit?.messageHandlers?.juceMessageHandler;
  if (handler) {
    handler.postMessage(json);
    return;
  }

  // Windows WebView2 / legacy fallback
  const ext = window.external as { invoke?: (s: string) => void } | undefined;
  if (ext?.invoke) {
    ext.invoke(json);
    return;
  }

  console.warn('[juce-bridge] No JUCE bridge available — message not sent:', message);
}

// ─── Receiving messages from JUCE ────────────────────────────────────────────

const listeners = new Set<MessageCallback>();

/**
 * Register a callback that fires whenever JUCE calls
 * `window.__receiveFromJuce(jsonString)`.
 *
 * Returns an unsubscribe function.
 */
export function onMessageFromJuce(callback: MessageCallback): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

// JUCE C++ calls this to push data into the React UI:
//   webBrowser->executeJavaScript(
//     R"(window.__receiveFromJuce('{"type":"paramUpdate","payload":{"id":"gain","value":0.5}}'))");
if (typeof window !== 'undefined') {
  window.__receiveFromJuce = (json: string) => {
    try {
      const message = JSON.parse(json) as JuceMessage;
      listeners.forEach((cb) => cb(message));
    } catch (e) {
      console.error('[juce-bridge] Failed to parse message from JUCE:', json, e);
    }
  };
}

// ─── Type augmentations ───────────────────────────────────────────────────────

declare global {
  interface Window {
    __JUCE__?: {
      postMessage: (json: string) => void;
    };
    webkit?: {
      messageHandlers?: {
        juceMessageHandler?: {
          postMessage: (json: string) => void;
        };
      };
    };
    /** Called by JUCE C++ to push messages into the React UI */
    __receiveFromJuce: (json: string) => void;
  }
}
