// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any -- loose YouTube API mocks */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

import {
  NativeYouTubePlayer,
  IFRAME_READY_TIMEOUT_MS,
  STATE_POLL_MS,
  activeEndSeconds,
  type FollowUpCard,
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
    expect(f.src).toContain("cc_load_policy=0");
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

  describe("completion = YouTube's actual ENDED state only", () => {
    const sim = { t: 0, state: -1, d: 41.64 };
    let inst: any;
    async function mount() {
      vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
      sim.t = 0;
      sim.state = -1;
      (window as any).YT = {
        Player: class {
          pause = vi.fn(() => {
            sim.state = 2;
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
            sim.t = s;
          }
          destroy() {
            this.destroyed = true;
          }
        },
      };
      render(<NativeYouTubePlayer {...props} />);
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
    }
    const tick = (n = 1) =>
      act(() => {
        vi.advanceTimersByTime(STATE_POLL_MS * n);
      });
    const ev = (data: number) => act(() => inst.opts.events.onStateChange({ data }));
    const poster = () => screen.queryByAltText("End image");
    const completes = async () => {
      const { track } = await import("@/lib/analytics");
      return (track as any).mock.calls.filter((c: any[]) => c[0] === "video_complete").length;
    };
    beforeEach(async () => {
      const { track } = await import("@/lib/analytics");
      (track as any).mockClear();
    });

    it("iframe requests loop=0 and never truncates with end=", async () => {
      await mount();
      const src = (screen.getByTitle(props.clipLabel) as HTMLIFrameElement).src;
      expect(src).toContain("loop=0");
      expect(src).not.toMatch(/[?&]end=/);
    });

    it("ENDED event shows the poster once and pauses the hidden player", async () => {
      await mount();
      sim.state = 1;
      ev(1);
      sim.state = 0;
      ev(0);
      ev(0);
      tick(4);
      expect(poster()).toBeTruthy();
      expect(inst.pause).toHaveBeenCalled();
      expect(await completes()).toBe(1);
    });

    it("missing ENDED event: polling actual state 0 completes exactly once", async () => {
      await mount();
      sim.state = 1;
      ev(1);
      tick(3);
      expect(poster()).toBeNull();
      sim.state = 0; // no event delivered
      tick();
      expect(poster()).toBeTruthy();
      tick(5);
      ev(0);
      expect(await completes()).toBe(1);
    });

    it("onReady reconciles a player that is already ENDED", async () => {
      await mount();
      sim.state = 0;
      act(() => inst.opts.events.onReady());
      expect(poster()).toBeTruthy();
    });

    it("time wrap near the end (seek back / silent loop), pause and buffering never synthesize completion", async () => {
      await mount();
      sim.state = 1;
      ev(1);
      sim.t = 41.5;
      tick();
      sim.t = 0.1; // native seek back or auto-loop: indistinguishable, so not completion
      tick();
      for (const st of [2, 3, 1, 5]) {
        sim.state = st;
        ev(st);
        tick(2);
      }
      expect(poster()).toBeNull();
      expect(await completes()).toBe(0);
    });

    it("completion stays latched against later autoplay", async () => {
      await mount();
      sim.state = 1;
      ev(1);
      sim.state = 0;
      ev(0);
      inst.pause.mockClear();
      sim.state = 1;
      ev(1);
      expect(inst.pause).toHaveBeenCalledTimes(1);
      expect(poster()).toBeTruthy();
    });

    it("site Replay ignores stale ENDED until new playback starts; repeated replays complete once each", async () => {
      await mount();
      for (let i = 1; i <= 2; i++) {
        sim.state = 1;
        ev(1);
        sim.state = 0;
        ev(0);
        expect(poster()).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
        expect(poster()).toBeNull();
        // Player still reports ENDED / emits a stale ENDED before PLAYING arrives.
        ev(0);
        tick(3);
        expect(poster()).toBeNull();
      }
      expect(await completes()).toBe(2);
    });

    it("unmount stops polling and destroys the player", async () => {
      await mount();
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      cleanup();
      expect(vi.getTimerCount()).toBe(0);
      expect(inst.destroyed).toBe(true);
    });
  });

  describe("Souk end bound (end=42)", () => {
    const bound = { videoId: "3ZHDlNTTW1w", endSeconds: 42 };
    const src = () => (screen.getByTitle(props.clipLabel) as HTMLIFrameElement).src;

    it("is absent by default", () => {
      render(<NativeYouTubePlayer {...props} />);
      expect(src()).not.toMatch(/[?&]end=/);
    });

    it("is applied only to the exact bound video ID", () => {
      render(<NativeYouTubePlayer {...props} endBound={bound} />);
      expect(src()).toContain("&end=42&");
      cleanup();
      render(<NativeYouTubePlayer {...props} videoId="OTHERVIDEO1" endBound={bound} />);
      expect(src()).toContain("/embed/OTHERVIDEO1?");
      expect(src()).not.toMatch(/[?&]end=/);
      expect(activeEndSeconds("3ZHDlNTTW1w", bound)).toBe(42);
      expect(activeEndSeconds("PQLszZ75Yb0", bound)).toBeNull();
      expect(activeEndSeconds("3ZHDlNTTW1w")).toBeNull();
    });

    it("the Souk route uses the replacement video with no end bound", async () => {
      const mod = await import("@/routes/ramadan_.souk");
      expect(mod.SOUK_VIDEO_ID).toBe("a5FywNpePwc");
      expect("SOUK_END_BOUND" in mod).toBe(false);
    });

    it("site Replay re-applies the bound via loadVideoById; ENDED then completes again once", async () => {
      const calls: any[] = [];
      let inst: any;
      (window as any).YT = {
        Player: class {
          constructor(
            public el: HTMLElement,
            public opts: any,
          ) {
            // eslint-disable-next-line @typescript-eslint/no-this-alias -- capture mock instance
            inst = this;
          }
          loadVideoById(o: any) {
            calls.push(["load", o]);
          }
          seekTo(...a: any[]) {
            calls.push(["seek", ...a]);
          }
          playVideo() {}
          unMute() {}
          pauseVideo() {}
          destroy() {}
        },
      };
      render(<NativeYouTubePlayer {...props} endBound={bound} />);
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
      const ev = (data: number) => act(() => inst.opts.events.onStateChange({ data }));
      ev(1);
      ev(0);
      expect(screen.getByAltText("End image")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
      expect(calls).toEqual([
        ["load", { videoId: "3ZHDlNTTW1w", startSeconds: 0, endSeconds: 42 }],
      ]);
      ev(0); // stale
      expect(screen.queryByAltText("End image")).toBeNull();
      ev(1);
      ev(0);
      expect(screen.getByAltText("End image")).toBeTruthy();
    });

    it("without a bound, Replay still uses seekTo", async () => {
      installYT();
      render(<NativeYouTubePlayer {...props} />);
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
      fireEvent.click(screen.getByRole("button", { name: /^Replay/ }));
      expect(api!.seek).toHaveBeenCalledWith(0, true);
    });
  });

  it("asks for captions off and never forces them on or hides the viewer's CC control", async () => {
    const calls: string[] = [];
    let inst: any;
    (window as any).YT = {
      Player: class {
        constructor(
          public el: HTMLElement,
          public opts: any,
        ) {
          // eslint-disable-next-line @typescript-eslint/no-this-alias -- capture mock instance
          inst = this;
        }
        loadModule(m: string) {
          calls.push(`loadModule:${m}`);
        }
        unloadModule(m: string) {
          calls.push(`unloadModule:${m}`);
        }
        setOption(m: string, o: string, v: unknown) {
          calls.push(`setOption:${m}.${o}=${JSON.stringify(v)}`);
        }
        getOption() {
          return undefined;
        }
        getOptions() {
          return [];
        }
        playVideo() {}
        seekTo() {}
        unMute() {}
        pauseVideo() {}
        destroy() {}
      },
    };
    render(<NativeYouTubePlayer {...props} />);
    const f = screen.getByTitle(props.clipLabel) as HTMLIFrameElement;
    // Requested off, never forced on.
    expect(f.src).toContain("cc_load_policy=0");
    expect(f.src).not.toContain("cc_load_policy=1");
    fireEvent.load(f);
    await flush();
    act(() => inst.opts.events.onStateChange({ data: 1 }));
    await flush();
    // No module loading, no track selection, and the module is never unloaded, so the
    // viewer can still turn captions on themselves.
    expect(calls).toEqual([]);
  });

  describe("follow-up card (Souk WhatsApp invitation)", () => {
    const follow: FollowUpCard = {
      url: "/wa.png",
      alt: "Invite",
      width: 1054,
      height: 1492,
      delayMs: 3000,
      link: {
        href: "https://whatsapp.com/x",
        label: "Join channel",
        rect: { left: 6.6, top: 52.5, width: 75.2, height: 39.2 },
      },
    };
    const actions = () =>
      [
        ...screen.getByRole("navigation", { name: "Video actions" }).querySelectorAll("a,button"),
      ].map((b) => b.textContent?.trim());
    async function endVideo() {
      installYT();
      render(<NativeYouTubePlayer {...props} followUpCard={follow} />);
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
      vi.useFakeTimers();
      act(() => api!.opts.events.onStateChange({ data: 0 }));
    }
    const shown = () =>
      screen.getByTestId("follow-up-card").getAttribute("aria-hidden") === "false";

    it("holds the end card 3s, then reveals the linked invitation; actions stay throughout", async () => {
      await endVideo();
      expect(screen.getByAltText("End image")).toBeTruthy();
      expect(shown()).toBe(false);
      expect(actions()).toEqual(["Play again", "Share", "Return to home"]);
      act(() => vi.advanceTimersByTime(2999));
      expect(shown()).toBe(false);
      act(() => vi.advanceTimersByTime(1));
      expect(shown()).toBe(true);
      expect(actions()).toEqual(["Play again", "Share", "Return to home"]);
      const link = screen.getByRole("link", { name: "Join channel" });
      expect(link.getAttribute("href")).toBe("https://whatsapp.com/x");
      expect(link.getAttribute("target")).toBe("_blank");
      expect((link as HTMLElement).style.left).toBe("6.6%");
    });

    it("replay resets the sequence and the timer; a second end restarts the 3s hold", async () => {
      await endVideo();
      act(() => vi.advanceTimersByTime(1500));
      fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
      expect(screen.queryByTestId("follow-up-card")).toBeNull();
      act(() => vi.advanceTimersByTime(5000));
      expect(screen.queryByTestId("follow-up-card")).toBeNull();
      act(() => api!.opts.events.onStateChange({ data: 1 }));
      act(() => api!.opts.events.onStateChange({ data: 0 }));
      expect(shown()).toBe(false);
      act(() => vi.advanceTimersByTime(3000));
      expect(shown()).toBe(true);
      fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
      expect(screen.queryByTestId("follow-up-card")).toBeNull();
    });

    it("unmount clears the pending timer", async () => {
      await endVideo();
      const spy = vi.spyOn(globalThis, "clearTimeout");
      cleanup();
      expect(spy).toHaveBeenCalled();
      expect(() => vi.advanceTimersByTime(5000)).not.toThrow();
    });

    it("with no end image, the invitation shows directly on ENDED and replay hides it", async () => {
      installYT();
      render(
        <NativeYouTubePlayer {...props} endScreenUrl={undefined} followUpCard={{ ...follow, delayMs: 0 }} />,
      );
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
      vi.useFakeTimers();
      act(() => api!.opts.events.onStateChange({ data: 0 }));
      act(() => vi.advanceTimersByTime(0));
      expect(screen.queryByAltText("End image")).toBeNull();
      expect(shown()).toBe(true);
      expect(screen.getByRole("link", { name: "Join channel" }).getAttribute("target")).toBe("_blank");
      expect(actions()).toEqual(["Play again", "Share", "Return to home"]);
      fireEvent.click(screen.getByRole("button", { name: /Play again/ }));
      expect(screen.queryByTestId("follow-up-card")).toBeNull();
    });

    it("without followUpCard nothing extra renders", async () => {
      installYT();
      render(<NativeYouTubePlayer {...props} />);
      fireEvent.load(screen.getByTitle(props.clipLabel));
      await flush();
      act(() => api!.opts.events.onStateChange({ data: 0 }));
      expect(screen.queryByTestId("follow-up-card")).toBeNull();
    });

    it("the Souk route shows the updated JPEG invitation with the purple-arrow alt", async () => {
      const { SOUK_FOLLOW_UP, SOUK_WHATSAPP_URL } = await import("@/routes/ramadan_.souk");
      expect(SOUK_WHATSAPP_URL).toBe("https://whatsapp.com/channel/0029VbDvQ3A0QeadypDjnV3q");
      expect(SOUK_FOLLOW_UP.url).toBe(
        "/__l5e/assets-v1/14b708cd-adb2-4c45-a21f-2b13557c96f0/souk-whatsapp-channel-invitation.jpg",
      );
      expect(SOUK_FOLLOW_UP.alt).toContain("Join our WhatsApp Channel");
      expect(SOUK_FOLLOW_UP.alt).toContain("purple arrow pointing down");
      expect(SOUK_FOLLOW_UP.width).toBe(1054);
      expect(SOUK_FOLLOW_UP.height).toBe(1492);
      expect(SOUK_FOLLOW_UP.delayMs).toBe(0);
      expect(SOUK_FOLLOW_UP.link.href).toBe(SOUK_WHATSAPP_URL);
      expect(SOUK_FOLLOW_UP.link.rect).toEqual({ left: 6.6, top: 52.5, width: 75.2, height: 39.2 });
    });
  });
});

describe("Souk sunset reveal", () => {
  it("configures a 750ms warm reveal only on the Souk card", async () => {
    const { SOUK_FOLLOW_UP } = await import("@/routes/ramadan_.souk");
    expect(SOUK_FOLLOW_UP.reveal).toEqual({ background: "var(--gradient-souk-sunset)", blurredBackdrop: true, durationMs: 750 });
    expect(SOUK_FOLLOW_UP.delayMs).toBe(0);
    expect(SOUK_FOLLOW_UP.link.rect).toEqual({ left: 6.6, top: 52.5, width: 75.2, height: 39.2 });
  });
});
