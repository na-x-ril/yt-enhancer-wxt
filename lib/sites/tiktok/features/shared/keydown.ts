// lib/sites/tiktok/features/shared/keydown.ts
//
// Shared keyboard-listener lifecycle for every TikTok path. The primitive owns
// attach/detach and the editable-field guard; each path feature supplies its
// own shortcut handler so feed/video/search stay independent.

export type KeydownHandler = (event: KeyboardEvent) => void;

export interface KeydownListenerOptions {
  /** Event target; document by default. */
  target?: EventTarget;
  /** Capture by default so TikTok cannot swallow a shortcut first. */
  capture?: boolean;
}

/** True when the key event comes from a field the user is typing into. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target) return false;

  const element = target as Partial<HTMLElement>;
  if (typeof element.tagName !== "string") return false;
  if (element.isContentEditable) return true;

  const tag = element.tagName.toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

export class KeydownListener {
  private controller: AbortController | null = null;

  constructor(private readonly handler: KeydownHandler) {}

  start(options: KeydownListenerOptions = {}): void {
    this.stop();

    const controller = new AbortController();
    this.controller = controller;

    const target = options.target ?? document;
    const capture = options.capture ?? true;
    const listener = (event: Event) => {
      const keyboardEvent = event as KeyboardEvent;
      if (isEditableTarget(keyboardEvent.target)) return;
      this.handler(keyboardEvent);
    };

    target.addEventListener("keydown", listener, {
      capture,
      signal: controller.signal,
    });
  }

  stop(): void {
    this.controller?.abort();
    this.controller = null;
  }
}
