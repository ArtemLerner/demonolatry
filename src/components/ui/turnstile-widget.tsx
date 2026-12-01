"use client";

import * as React from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "error-callback"?: (code: string) => void;
          "expired-callback"?: () => void;
        }
      ) => number;
      remove: (id: number) => void;
    };
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface TurnstileProps {
  siteKey: string;
  onVerify: (token: string) => void;
  onError?: (errorCode: string) => void;
  className?: string;
}

/**
 * Renders a Cloudflare Turnstile widget and returns the token via onVerify.
 * Loads the Turnstile script once.
 */
export function TurnstileWidget({
  siteKey,
  onVerify,
  onError,
  className,
}: TurnstileProps) {
  const widgetRef = React.useRef<HTMLDivElement>(null);
  const widgetIdRef = React.useRef<number | null>(null);
  const onVerifyRef = React.useRef(onVerify);
  const onErrorRef = React.useRef(onError);

  React.useEffect(() => {
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
  }, [onVerify, onError]);

  const initWidget = React.useCallback(() => {
    if (!widgetRef.current || widgetIdRef.current !== null) return;
    if (!window.turnstile) return;

    const id = window.turnstile.render(widgetRef.current, {
      sitekey: siteKey,
      callback: (token: string) => {
        onVerifyRef.current(token);
      },
      "error-callback": (code: string) => {
        onErrorRef.current?.(code);
      },
      "expired-callback": () => {
        widgetIdRef.current = null;
        onVerifyRef.current("");
      },
    });
    widgetIdRef.current = id;
  }, [siteKey]);

  React.useEffect(() => {
    if (window.turnstile) {
      initWidget();
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => initWidget();
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [initWidget]);

  // Reset widget when component unmounts
  React.useEffect(() => {
    return () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, []);

  if (!siteKey) {
    console.warn("[turnstile] NEXT_PUBLIC_TURNSTILE_SITE_KEY not set");
  }

  return (
    <div
      ref={widgetRef}
      className={className}
      style={{ display: siteKey ? "block" : "none" }}
    />
  );
}

export function useTurnstile() {
  const [token, setToken] = React.useState("");
  return { token, setToken };
}
