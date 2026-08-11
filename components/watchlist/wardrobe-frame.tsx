"use client";

import { type ReactNode, useState } from "react";

import { THEMES, type ThemeId } from "@/lib/themes";
import { cn } from "@/lib/utils";

type NavAction = "mood" | "cravings" | "vibes" | "genres" | "faves";

const NAV_ITEMS: { key: NavAction; label: string }[] = [
  { key: "mood",     label: "mood" },
  { key: "cravings", label: "cravings" },
  { key: "vibes",    label: "vibes" },
  { key: "genres",   label: "genres" },
  { key: "faves",    label: "faves" },
];

export function WardrobeFrame({
  children,
  clubName = "Film Club",
  onClubNameChange,
  theme,
  onThemeChange,
  onMore,
  onNavAction,
  supabaseEnabled,
  userEmail,
  onSignIn,
  onSignOut,
}: {
  children: ReactNode;
  clubName?: string;
  onClubNameChange?: (name: string) => void;
  theme?: ThemeId;
  onThemeChange?: (t: ThemeId) => void;
  onMore?: () => void;
  onNavAction?: (action: NavAction) => void;
  supabaseEnabled?: boolean;
  userEmail?: string | null;
  onSignIn?: (email: string) => Promise<{ error: string | null }>;
  onSignOut?: () => void;
}) {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(clubName);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showAuthPanel, setShowAuthPanel] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authSent, setAuthSent] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  function commitName() {
    const trimmed = nameInput.trim() || "Film Club";
    setNameInput(trimmed);
    onClubNameChange?.(trimmed);
    setEditingName(false);
  }

  async function handleSignIn() {
    if (!authEmail.trim() || !onSignIn) return;
    setAuthLoading(true);
    const { error } = await onSignIn(authEmail.trim());
    setAuthLoading(false);
    if (!error) setAuthSent(true);
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-3 sm:p-6">
      <div className="crt-bezel w-full max-w-4xl">
        <div className="crt-screen leopard font-pixel">

          {/* ── Title bar ── */}
          <header className="title-bar flex items-center justify-between gap-2 px-3 py-2 text-sm">
            <span className="shrink-0 tracking-widest">Film Club</span>

            <div className="flex min-w-0 items-center gap-1.5">
              {/* Sync / auth button */}
              {supabaseEnabled && (
                <button
                  type="button"
                  onClick={() => setShowAuthPanel((v) => !v)}
                  className="bevel-out shrink-0 px-2 py-0.5 text-[0.6rem] tracking-wider"
                >
                  {userEmail
                    ? `👤 ${userEmail.split("@")[0]}`
                    : "🔒 sync"}
                </button>
              )}

              {/* Theme picker toggle */}
              <button
                type="button"
                onClick={() => setShowThemePicker((v) => !v)}
                className="bevel-out shrink-0 px-2 py-0.5 text-[0.6rem] tracking-wider"
                aria-label="Pick theme"
              >
                🎨
              </button>

              {/* Club name badge — click to rename */}
              {editingName ? (
                <input
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onBlur={commitName}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitName();
                    if (e.key === "Escape") {
                      setEditingName(false);
                      setNameInput(clubName);
                    }
                  }}
                  className="bevel-in w-36 bg-white px-2 py-0.5 text-[0.65rem] text-(--cl-ink) outline-none"
                  placeholder="club name"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(clubName);
                    setEditingName(true);
                  }}
                  title="Click to rename your club"
                  className="bevel-out max-w-[160px] truncate px-2 py-0.5 text-[0.65rem] tracking-wider"
                >
                  {clubName} ✏
                </button>
              )}
            </div>
          </header>

          {/* ── Theme picker row ── */}
          {showThemePicker && (
            <div className="title-bar flex items-center gap-2 px-3 py-2">
              <span className="shrink-0 text-[0.6rem] tracking-wider opacity-80">
                theme:
              </span>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onThemeChange?.(t.id);
                    setShowThemePicker(false);
                  }}
                  title={t.label}
                  aria-label={t.label}
                  className={cn(
                    "size-5 rounded-full border-2 transition-transform",
                    theme === t.id
                      ? "scale-125 border-white"
                      : "border-transparent opacity-75 hover:opacity-100",
                  )}
                  style={{ background: t.swatch }}
                />
              ))}
            </div>
          )}

          {/* ── Auth panel ── */}
          {showAuthPanel && supabaseEnabled && (
            <div className="bevel-in mx-3 mt-2 flex flex-col gap-2 p-3">
              {userEmail ? (
                <div className="flex items-center justify-between">
                  <p className="text-[10px] text-(--chrome-dark)">
                    signed in as{" "}
                    <strong className="text-(--cl-ink)">{userEmail}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut?.();
                      setShowAuthPanel(false);
                      setAuthSent(false);
                      setAuthEmail("");
                    }}
                    className="bevel-out px-2 py-0.5 text-[10px]"
                  >
                    sign out
                  </button>
                </div>
              ) : authSent ? (
                <p className="text-[10px] text-(--cl-ink)">
                  ✉ magic link sent — check your email to log in!
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="your email…"
                    className="bevel-in h-8 flex-1 bg-white px-2 text-xs text-(--cl-ink) outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleSignIn();
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => void handleSignIn()}
                    disabled={authLoading}
                    className="bevel-out px-2 py-1 text-[10px]"
                  >
                    {authLoading ? "sending…" : "get link"}
                  </button>
                </div>
              )}
              <p className="text-[9px] text-(--chrome-dark)">
                sign in to sync your vault across all your devices
              </p>
            </div>
          )}

          {/* ── Main content ── */}
          <div className="flex flex-col gap-3 p-3 sm:p-5">{children}</div>

          {/* ── Nav bar ── */}
          <nav className="title-bar flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-[0.65rem]">
            {NAV_ITEMS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => onNavAction?.(key)}
                className="uppercase tracking-wider opacity-90 hover:opacity-100 hover:underline"
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={onMore}
              className="bevel-out ml-auto px-2 py-0.5 tracking-wider"
            >
              more
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

export function ScreenPanel({
  title,
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bevel-in", className)}>
      {title ? (
        <h2 className="title-bar px-2.5 py-1 text-xs">{title}</h2>
      ) : null}
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}
