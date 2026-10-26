// lib/sites/tiktok/features/shared/keydown.test.ts

import { describe, expect, it, vi } from "vitest";
import { isEditableTarget, KeydownListener } from "./keydown";

class FakeElement extends EventTarget {
  constructor(
    public tagName: string,
    public isContentEditable = false,
  ) {
    super();
  }
}

describe("isEditableTarget", () => {
  it("flags inputs, textareas, selects, and contenteditable", () => {
    expect(isEditableTarget(new FakeElement("INPUT"))).toBe(true);
    expect(isEditableTarget(new FakeElement("TEXTAREA"))).toBe(true);
    expect(isEditableTarget(new FakeElement("SELECT"))).toBe(true);
    expect(isEditableTarget(new FakeElement("DIV", true))).toBe(true);
  });

  it("ignores regular elements and null", () => {
    expect(isEditableTarget(new FakeElement("DIV"))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});

describe("KeydownListener", () => {
  it("forwards keydown events and detaches on stop", () => {
    const target = new EventTarget();
    const handler = vi.fn();
    const listener = new KeydownListener(handler);

    listener.start({ target });
    target.dispatchEvent(new Event("keydown"));
    expect(handler).toHaveBeenCalledTimes(1);

    listener.stop();
    target.dispatchEvent(new Event("keydown"));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("ignores keys typed into editable fields", () => {
    const input = new FakeElement("INPUT");
    const handler = vi.fn();
    const listener = new KeydownListener(handler);

    listener.start({ target: input });
    input.dispatchEvent(new Event("keydown"));
    expect(handler).not.toHaveBeenCalled();

    listener.stop();
  });

  it("replaces the previous binding when started twice", () => {
    const target = new EventTarget();
    const handler = vi.fn();
    const listener = new KeydownListener(handler);

    listener.start({ target });
    listener.start({ target });
    target.dispatchEvent(new Event("keydown"));
    expect(handler).toHaveBeenCalledTimes(1);

    listener.stop();
  });
});
