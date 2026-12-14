"use client";
import { useEffect, useRef } from "react";

/** Официальный Telegram Login Widget. Домен должен быть задан у бота через @BotFather → /setdomain. */
export function TelegramLogin({ bot, authUrl }: { bot: string; authUrl: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || !bot) return;
    ref.current.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.async = true;
    s.setAttribute("data-telegram-login", bot);
    s.setAttribute("data-size", "large");
    s.setAttribute("data-radius", "12");
    s.setAttribute("data-auth-url", authUrl);
    s.setAttribute("data-request-access", "write");
    ref.current.appendChild(s);
  }, [bot, authUrl]);
  return <div ref={ref} className="flex justify-center min-h-10" />;
}
