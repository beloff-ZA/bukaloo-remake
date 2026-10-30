// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any -- loose YouTube API mocks */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

import {
  NativeYouTubePlayer,
  IFRAME_READY_TIMEOUT_MS,
  PROGRESS_SAMPLE_MS,
  isAutoLoop,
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
    const labels = [
      ...screen.getByRole("navigation", { name: "Video actions" }).querySelectorAll("a,button"),
    ].map((b) => b.textContent?.trim());
    expect(labels).toEqual(["Play again", "Share", "Return to home"]);
    expect(screen.getByRole("link", { name: "Return to home" }).getAttribute("href")).toBe("/");
    expect(screen.queryByText(/Ramadan Journey/)).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Share/ }));
    });
    expect(writeText).toHaveBeenCalledWith("https://youtu.be/3ZHDlNTTW1w");
    fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
    expect(api!.seek).toHaveBeenCalledWith(0, true);
    expect(api!.play).toHaveBeenCalled();
    expect(screen.queryByAltText("End image")).toBeNull();
  });

  it("persistent bottom bar (Replay/Return to home) and control row sit outside the iframe area", async () => {
    installYT();
    render(<NativeYouTubePlayer {...props} />);
    const f = screen.getByTitle(props.clipLabel);
    fireEvent.load(f);
    await flush();
    const nav = screen.getByRole("navigation", { name: "Video actions" });
    const items = [...nav.querySelectorAll("a,button")].map((b) => b.textContent?.trim());
    expect(items).toEqual(["Replay", "Return to home"]);
    expect(screen.queryByText(/Ramadan Journey/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Share/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Return to home" }).getAttribute("href")).toBe("/");
    // Neither bar nor control row is inside the iframe's container or absolutely positioned.
    const box = f.parentElement!;
    const row = screen.getByTestId("player-control-row");
    for (const el of [nav, row]) {
      expect(box.contains(el)).toBe(false);
      expect(el.className).not.toMatch(/absolute|fixed/);
    }
    expect(row.contains(screen.getByRole("link", { name: /Watch on YouTube/ }))).toBe(true);
    expect(row.contains(screen.getByRole("button", { name: /fullscreen/ }))).toBe(true);
    expect(nav.className).toMatch(/safe-area-inset-bottom/);
    expect(coveringButtons()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /^Replay/ }));
    expect(api!.seek).toHaveBeenCalledWith(0, true);
    expect(api!.play).toHaveBeenCalled();
  });

  it("Replay with no API available reloads the native iframe", async () => {
    render(<NativeYouTubePlayer {...props} />);
    const f = screen.getByTitle(props.clipLabel);
    fireEvent.load(f);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: /^Replay/ }));
    await flush();
    expect(screen.getByTitle(props.clipLabel)).not.toBe(f);
  });

  it("reload retires the API instance and destroys it only after React replaces the iframe", async () => {
    const instances: any[] = [];
    (window as any).YT = {
      Player: class {
        destroyed = false;
        constructor(
          public el: HTMLElement,
          public opts: any,
        ) {
          instances.push(this);
        }
        playVideo() {}
        unMute() {}
        seekTo() {
          throw new Error("player broken");
        }
        // Realistic: YT.destroy removes its iframe from the DOM.
        destroy() {
          this.destroyed = true;
          this.el.parentNode?.removeChild(this.el);
        }
      },
    };
    const errors: unknown[] = [];
    const onErr = (e: ErrorEvent) => errors.push(e.error);
    window.addEventListener("error", onErr);
    render(<NativeYouTubePlayer {...props} />);
    const first = screen.getByTitle(props.clipLabel);
    fireEvent.load(first);
    fireEvent.load(first); // repeated load events on the same frame
    await flush();
    expect(instances).toHaveLength(1);
    const old = instances[0];
    act(() => old.opts.events.onError({ data: 150 }));
    expect(screen.getByRole("alert")).toBeTruthy();
    act(() => old.opts.events.onStateChange({ data: 0 }));
    // Play Again -> seekTo throws -> reload path.
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
    });
    await flush();
    const second = screen.getByTitle(props.clipLabel);
    expect(second).not.toBe(first);
    expect(old.destroyed).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByAltText("End image")).toBeNull();
    // Stale callbacks from the retired player must not touch the new frame.
    act(() => old.opts.events.onError({ data: 150 }));
    act(() => old.opts.events.onStateChange({ data: 0 }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByAltText("End image")).toBeNull();
    fireEvent.load(second);
    fireEvent.load(second);
    await flush();
    expect(instances).toHaveLength(2);
    expect(instances[1].el).toBe(second);
    // Second reload, then unmount, cleans up without throwing.
    act(() => {
      instances[1].opts.events.onStateChange({ data: 0 });
    });
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
    });
    await flush();
    expect(instances[1].destroyed).toBe(true);
    fireEvent.load(screen.getByTitle(props.clipLabel));
    await flush();
    cleanup();
    expect(instances[2].destroyed).toBe(true);
    window.removeEventListener("error", onErr);
    expect(errors).toEqual([]);
  });

  it("an API load that resolves after the frame was replaced does not attach to the stale frame", async () => {
    vi.useFakeTimers();
    const instances: any[] = [];
    render(<NativeYouTubePlayer {...props} />);
    // Frame never loads -> watchdog -> Reload, while first API load is pending.
    await act(async () => {
      vi.advanceTimersByTime(IFRAME_READY_TIMEOUT_MS + 10);
    });
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    vi.useRealTimers();
    (window as any).YT = {
      Player: class {
        constructor(
          public el: HTMLElement,
          public opts: any,
        ) {
          instances.push(this);
        }
        destroy() {}
      },
    };
    const f = screen.getByTitle(props.clipLabel);
    fireEvent.load(f);
    await flush();
    expect(instances).toHaveLength(1);
    expect(instances[0].el).toBe(f);
  });

  describe("completion detection (Shorts auto-loop safety net)", () => {
    const sim = { t: 0, state: -1, d: 41.64 };
    let inst: any;
    async function mount() {
      vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
      sim.t = 0;
      sim.state = -1;
      (window as any).YT = {
        Player: class {
          pause = vi.fn();
          seek = vi.fn((s: number) => {
            sim.t = s;
          });
          destroyed = false;
          constructor(
            public el: HTMLElement,
            public opts: any,
          ) {
            // eslint-disable-next-line @typescript-eslint/no-this-alias -- capture mock instance
            inst = this;
          }
          getCurrentTime() {
            return sim.t;
          }
          getDuration() {
            return sim.d;
          }
          getPlayerState() {
            return sim.state;
          }
          pauseVideo() {
            this.pause();
          }
          playVideo() {}
          unMute() {}
          seekTo(s: number) {
            this.seek(s);
          }
          destroy() {
            this.destroyed = true;
          }
        },
      };
      const utils = render(<NativeYouTubePlayer {...props} />);
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
      return utils;
    }
    /** Advance real-time playback in sample-sized steps. */
    function play(toT: number) {
      sim.state = 1;
      while (sim.t < toT) {
        sim.t = Math.min(toT, +(sim.t + PROGRESS_SAMPLE_MS / 1000).toFixed(3));
        act(() => {
          vi.advanceTimersByTime(PROGRESS_SAMPLE_MS);
        });
      }
    }
    function tick(n = 1) {
      act(() => {
        vi.advanceTimersByTime(PROGRESS_SAMPLE_MS * n);
      });
    }
    const completes = async () => {
      const { track } = await import("@/lib/analytics");
      return (track as any).mock.calls.filter((c: any[]) => c[0] === "video_complete").length;
    };
    beforeEach(async () => {
      const { track } = await import("@/lib/analytics");
      (track as any).mockClear();
    });

    it("iframe requests loop=0", async () => {
      await mount();
      expect((screen.getByTitle(props.clipLabel) as HTMLIFrameElement).src).toContain("loop=0");
    });

    it("normal ENDED shows the poster once and pauses the hidden player", async () => {
      await mount();
      play(41.64);
      act(() => inst.opts.events.onStateChange({ data: 0 }));
      act(() => inst.opts.events.onStateChange({ data: 0 }));
      expect(screen.getByAltText("End image")).toBeTruthy();
      expect(inst.pause).toHaveBeenCalled();
      expect(await completes()).toBe(1);
    });

    it("missing ENDED + automatic loop after full playback completes exactly once, never before the end", async () => {
      await mount();
      play(41.5);
      expect(screen.queryByAltText("End image")).toBeNull();
      sim.t = 0.1; // player silently looped
      tick();
      expect(screen.getByAltText("End image")).toBeTruthy();
      expect(inst.pause).toHaveBeenCalledTimes(1);
      tick(4);
      act(() => inst.opts.events.onStateChange({ data: 0 }));
      expect(await completes()).toBe(1);
    });

    it("mid-clip pause and buffering never trigger completion", async () => {
      await mount();
      play(20);
      sim.state = 2;
      tick(10);
      sim.state = 3;
      tick(10);
      play(30);
      expect(screen.queryByAltText("End image")).toBeNull();
    });

    it("manual seek back mid-clip or from late in the clip does not trigger completion", async () => {
      await mount();
      play(20);
      sim.t = 0.2;
      tick();
      play(39);
      sim.t = 0; // seek back from 39s
      tick();
      expect(screen.queryByAltText("End image")).toBeNull();
      // Seek forward to the end then back: the end sample was not reached naturally.
      sim.t = 41.4;
      tick();
      sim.t = 0.1;
      tick();
      expect(screen.queryByAltText("End image")).toBeNull();
    });

    it("Replay near the end and repeated replays reset evidence; each playthrough completes once", async () => {
      await mount();
      play(41.4);
      fireEvent.click(screen.getByRole("button", { name: /^Replay/ }));
      tick(2);
      expect(screen.queryByAltText("End image")).toBeNull();
      for (let i = 1; i <= 2; i++) {
        play(41.5);
        sim.t = 0.05;
        tick();
        expect(screen.getByAltText("End image")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
        expect(screen.queryByAltText("End image")).toBeNull();
        tick(2);
        expect(screen.queryByAltText("End image")).toBeNull();
      }
      expect(await completes()).toBe(2);
    });

    it("unmount stops sampling and destroys the player", async () => {
      await mount();
      play(5);
      const before = vi.getTimerCount();
      expect(before).toBeGreaterThan(0);
      cleanup();
      expect(vi.getTimerCount()).toBe(0);
      expect(inst.destroyed).toBe(true);
    });

    it("isAutoLoop requires natural playing sample at the very end", () => {
      const s = (t: number, natural = true, playing = true) => ({ t, wall: 0, natural, playing });
      expect(isAutoLoop(s(41.3), { t: 0.2 }, 41.64)).toBe(true);
      expect(isAutoLoop(s(40), { t: 0.2 }, 41.64)).toBe(false);
      expect(isAutoLoop(s(41.3, false), { t: 0.2 }, 41.64)).toBe(false);
      expect(isAutoLoop(s(41.3, true, false), { t: 0.2 }, 41.64)).toBe(false);
      expect(isAutoLoop(s(41.3), { t: 5 }, 41.64)).toBe(false);
      expect(isAutoLoop(null, { t: 0 }, 41.64)).toBe(false);
    });
  });
});
