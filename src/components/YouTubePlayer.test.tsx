// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

import { YouTubePlayer, __resetYouTubeApiForTests } from "./YouTubePlayer";

type Fake = { opts: any; seek: ReturnType<typeof vi.fn>; play: ReturnType<typeof vi.fn>; destroyed: boolean };
let players: Fake[] = [];

function installYT() {
  players = [];
  (window as any).YT = {
    Player: class {
      opts: any;
      seek = vi.fn();
      play = vi.fn();
      destroyed = false;
      constructor(_el: HTMLElement, opts: any) {
        this.opts = opts;
        players.push(this as unknown as Fake);
        setTimeout(() => opts.events.onReady?.(), 0);
      }
      playVideo() { this.play(); }
      seekTo(s: number, a: boolean) { this.seek(s, a); }
      mute() {}
      unMute() {}
      destroy() { this.destroyed = true; }
    },
  };
}
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 5)); });

beforeEach(() => {
  localStorage.clear();
  __resetYouTubeApiForTests();
  document.head.querySelectorAll("script").forEach((s) => s.remove());
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete (window as any).YT;
});

describe("YouTubePlayer (mocked IFrame API)", () => {
  it("plays manually, ends with 3 actions, replays, shares the YouTube link only, continues", async () => {
    installYT();
    const onContinue = vi.fn();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={onContinue} />);
    await flush();
    expect(players).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 1 clip/ }));
    await flush();
    expect(players[0].opts.videoId).toBe("PQLszZ75Yb0");
    expect(players[0].opts.playerVars.loop).toBe(0);
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    const labels = [...screen.getByRole("group").querySelectorAll("button")].map((b) => b.textContent?.trim());
    expect(labels).toEqual(["Play Again", "Continue to the Ramadan Journey", "Share"]);
    fireEvent.click(screen.getByText("Play Again"));
    expect(players[0].seek).toHaveBeenCalledWith(0, true);
    expect(players[0].play).toHaveBeenCalled();
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    const share = vi.fn().mockResolvedValue(undefined);
    (navigator as any).share = share;
    await act(async () => { fireEvent.click(screen.getByText("Share")); });
    expect(share).toHaveBeenCalledWith({ url: "https://youtu.be/PQLszZ75Yb0" });
    delete (navigator as any).share;
    fireEvent.click(screen.getByText("Continue to the Ramadan Journey"));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("resets fully when switching from an ended Day 1 to Day 2", async () => {
    installYT();
    const { rerender } = render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 1 clip/ }));
    await flush();
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    rerender(<YouTubePlayer videoId="00fGKsMMQB0" day={2} title="t" onContinue={() => {}} />);
    await flush();
    expect(players[0].destroyed).toBe(true);
    expect(screen.queryByRole("group")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 2 clip/ }));
    await flush();
    expect(players).toHaveLength(2);
    expect(players[1].opts.videoId).toBe("00fGKsMMQB0");
  });

  it("shows a retry when the API script errors, and recovers on retry", async () => {
    render(<YouTubePlayer videoId="00fGKsMMQB0" day={2} title="t" onContinue={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 2 clip/ }));
    const tag = document.head.querySelector<HTMLScriptElement>('script[data-yt-api="1"]')!;
    await act(async () => { tag.onerror?.(new Event("error")); });
    expect(screen.getByText(/could not be loaded/)).toBeTruthy();
    installYT();
    fireEvent.click(screen.getByRole("button", { name: /Retry the Day 2 clip/ }));
    await flush();
    expect(players).toHaveLength(1);
  });

  it("times out instead of hanging when the API never loads", async () => {
    vi.useFakeTimers();
    render(<YouTubePlayer videoId="00fGKsMMQB0" day={2} title="t" onContinue={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 2 clip/ }));
    await act(async () => { vi.advanceTimersByTime(10001); });
    expect(screen.getByText(/could not be loaded/)).toBeTruthy();
  });

  it("auto-starts muted when autoPlay is set, and unmutes via Tap for sound", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} autoPlay />);
    await flush();
    expect(players).toHaveLength(1);
    expect(players[0].opts.playerVars.mute).toBe(1);
    act(() => players[0].opts.events.onStateChange({ data: 1 }));
    const sound = screen.getByRole("button", { name: /Tap for sound on the Day 1 clip/ });
    fireEvent.click(sound);
    expect(screen.queryByRole("button", { name: /Tap for sound/ })).toBeNull();
  });

  it("does not auto-start without autoPlay", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} />);
    await flush();
    expect(players).toHaveLength(0);
  });

  it("fills the viewport in immersive mode, autoplays muted, and shows only replay/share after ending", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="Day 1" onContinue={() => {}} autoPlay immersive />);
    await flush();
    expect(players).toHaveLength(1);
    expect(players[0].opts.videoId).toBe("PQLszZ75Yb0");
    expect(players[0].opts.playerVars.mute).toBe(1);
    expect(players[0].opts.playerVars.loop).toBe(0);
    expect(players[0].play).toHaveBeenCalled();
    expect(screen.getByRole("region", { name: "Day 1 video clip" }).className).toContain("h-dvh");
    expect(screen.getByRole("button", { name: "Enter fullscreen" })).toBeTruthy();
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    expect([...screen.getByRole("group").querySelectorAll("button")].map((b) => b.textContent?.trim()))
      .toEqual(["Play Again", "Share"]);
    fireEvent.click(screen.getByRole("button", { name: "Play Again" }));
    expect(players[0].seek).toHaveBeenCalledWith(0, true);
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    const share = vi.fn().mockResolvedValue(undefined);
    (navigator as any).share = share;
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Share" })); });
    expect(share).toHaveBeenCalledWith({ url: "https://youtu.be/PQLszZ75Yb0" });
    delete (navigator as any).share;
  });
});
