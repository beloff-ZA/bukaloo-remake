// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

import {
  NativeYouTubePlayer,
  IFRAME_READY_TIMEOUT_MS,
  youTubeErrorMessage,
} from "./NativeYouTubePlayer";
import { __resetYouTubeApiForTests } from "./YouTubePlayer";

let api: { opts: any; el: HTMLElement; seek: any; play: any } | null = null;
function installYT() {
  (window as any).YT = {
    Player: class {
      seek = vi.fn();
      play = vi.fn();
      constructor(el: HTMLElement, opts: any) {
        api = { opts, el, seek: this.seek, play: this.play };
      }
      playVideo() {
        this.play();
      }
      seekTo(s: number, a: boolean) {
        this.seek(s, a);
      }
      unMute() {}
      destroy() {}
    },
  };
}
const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 5));
  });
const props = {
  videoId: "3ZHDlNTTW1w",
  clipKey: "souk",
  clipLabel: "Ramadan Calendar Experience video",
  day: 1,
  watchUrl: "https://www.youtube.com/shorts/3ZHDlNTTW1w",
  endScreenUrl: "/end.png",
  endScreenAlt: "End image",
  onContinue: vi.fn(),
};
const coveringButtons = () =>
  [...document.querySelectorAll("button")].filter((b) => /inset-0/.test(b.className));

beforeEach(() => {
  api = null;
  localStorage.clear();
  __resetYouTubeApiForTests();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete (window as any).YT;
});

describe("NativeYouTubePlayer (souk)", () => {
  it("renders a native iframe with controls, correct video and attributes; nothing covers it", async () => {
    installYT();
    render(<NativeYouTubePlayer {...props} />);
    const f = screen.getByTitle("Ramadan Calendar Experience video") as HTMLIFrameElement;
    expect(f.src).toContain("/embed/3ZHDlNTTW1w?");
    expect(f.src).toContain("controls=1");
    expect(f.src).toContain("autoplay=1");
    expect(f.getAttribute("allow")).toContain("autoplay");
    expect(f.getAttribute("allow")).toContain("encrypted-media");
    expect(f.getAttribute("referrerpolicy")).toBe("strict-origin-when-cross-origin");
    expect(f.hasAttribute("allowfullscreen")).toBe(true);
    expect(f.hasAttribute("sandbox")).toBe(false);
    fireEvent.load(f);
    await flush();
    expect(api?.el).toBe(f);
    // Autoplay blocked / cued / buffering: no PLAYING event — still no overlay.
    act(() => api!.opts.events.onStateChange({ data: 5 }));
    act(() => api!.opts.events.onStateChange({ data: 3 }));
    expect(coveringButtons()).toHaveLength(0);
    expect(screen.getByRole("link", { name: /Watch on YouTube/ }).getAttribute("href")).toBe(
      props.watchUrl,
    );
    expect(screen.getByRole("button", { name: /Enter fullscreen/ })).toBeTruthy();
  });

  it("API script failure leaves the native iframe usable with no spinner", async () => {
    // No window.YT: loader appends a script that never resolves in jsdom.
    render(<NativeYouTubePlayer {...props} />);
    const f = screen.getByTitle(props.clipLabel);
    fireEvent.load(f);
    await flush();
    expect(screen.getByTitle(props.clipLabel)).toBe(f);
    expect(coveringButtons()).toHaveLength(0);
    expect(document.querySelector(".animate-spin")).toBeNull();
  });

  it("iframe readiness watchdog shows a recovery notice + link, and reload works", async () => {
    vi.useFakeTimers();
    render(<NativeYouTubePlayer {...props} />);
    await act(async () => {
      vi.advanceTimersByTime(IFRAME_READY_TIMEOUT_MS + 10);
    });
    expect(screen.getByRole("alert").textContent).toMatch(/taking a while/);
    expect(screen.getByRole("link", { name: /Watch on YouTube/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("reports truthful error codes without destroying the iframe", async () => {
    installYT();
    render(<NativeYouTubePlayer {...props} />);
    const f = screen.getByTitle(props.clipLabel);
    fireEvent.load(f);
    await flush();
    act(() => api!.opts.events.onError({ data: 150 }));
    expect(screen.getByRole("alert").textContent).toMatch(/owner does not allow.*error 150/);
    expect(screen.getByTitle(props.clipLabel)).toBe(f);
    expect(youTubeErrorMessage(101)).toMatch(/owner does not allow/);
    expect(youTubeErrorMessage(153)).toMatch(/referrer/);
  });

  it("end card shows 3 actions; replay seeks/plays and hides it; share sends only the link", async () => {
    installYT();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });
    render(<NativeYouTubePlayer {...props} />);
    fireEvent.load(screen.getByTitle(props.clipLabel));
    await flush();
    expect(screen.queryByAltText("End image")).toBeNull();
    act(() => api!.opts.events.onStateChange({ data: 0 }));
    expect(screen.getByAltText("End image")).toBeTruthy();
    expect(localStorage.getItem("buka-clip-watched-souk")).toBe("1");
    const labels = [...screen.getByRole("group").querySelectorAll("button")].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(["Play Again", "Share", "Ramadan Journey"]);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Share/ }));
    });
    expect(writeText).toHaveBeenCalledWith("https://youtu.be/3ZHDlNTTW1w");
    fireEvent.click(screen.getByRole("button", { name: /Ramadan Journey/ }));
    expect(props.onContinue).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Play Again/ }));
    expect(api!.seek).toHaveBeenCalledWith(0, true);
    expect(api!.play).toHaveBeenCalled();
    expect(screen.queryByAltText("End image")).toBeNull();
  });
});
