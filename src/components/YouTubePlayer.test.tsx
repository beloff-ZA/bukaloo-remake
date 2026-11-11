// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

import { YouTubePlayer, __resetYouTubeApiForTests } from "./YouTubePlayer";
import day1EndCard from "@/assets/day1-iftar-end-screen.png.asset.json";

type Fake = { opts: any; seek: ReturnType<typeof vi.fn>; play: ReturnType<typeof vi.fn>; unmute: ReturnType<typeof vi.fn>; destroyed: boolean };
let players: Fake[] = [];

function installYT() {
  players = [];
  (window as any).YT = {
    Player: class {
      opts: any;
      seek = vi.fn();
      play = vi.fn();
      unmute = vi.fn();
      destroyed = false;
      constructor(_el: HTMLElement, opts: any) {
        this.opts = opts;
        players.push(this as unknown as Fake);
        setTimeout(() => opts.events.onReady?.(), 0);
      }
      playVideo() { this.play(); }
      seekTo(s: number, a: boolean) { this.seek(s, a); }
      mute() {}
      unMute() { this.unmute(); }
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
    expect(players[0].opts.playerVars.cc_load_policy).toBe(0);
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

  it("attempts immediate audible autoplay without a tap or muted mode", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} immersive autoPlay />);
    await flush();
    expect(players).toHaveLength(1);
    expect(players[0].opts.playerVars.mute).toBe(0);
    expect(players[0].opts.playerVars.autoplay).toBe(1);
    expect(players[0].unmute).toHaveBeenCalled();
    expect(players[0].play).toHaveBeenCalled();
    act(() => players[0].opts.events.onStateChange({ data: 1 }));
    expect(screen.queryByRole("button", { name: /Tap for sound/ })).toBeNull();
  });

  it("offers a manual audible retry when the browser blocks autoplay", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} immersive autoPlay />);
    await flush();
    act(() => players[0].opts.events.onAutoplayBlocked());
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 1 clip/ }));
    expect(players[0].seek).toHaveBeenCalledWith(0, true);
    expect(players[0].unmute).toHaveBeenCalledTimes(2);
    expect(players[0].play).toHaveBeenCalledTimes(2);
  });

  it("does not auto-start without autoPlay", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} />);
    await flush();
    expect(players).toHaveLength(0);
  });

  it("fills the viewport in immersive mode, plays with sound, and shows only replay/share after ending", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="Day 1" onContinue={() => {}} immersive />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 1 clip/ }));
    await flush();
    expect(players).toHaveLength(1);
    expect(players[0].opts.videoId).toBe("PQLszZ75Yb0");
    expect(players[0].opts.playerVars.mute).toBe(0);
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

  it("shows the exact end card and three ordered choices only after ENDED, holds it, shares and replays", async () => {
    installYT();
    const onContinue = vi.fn();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="Day 1" onContinue={onContinue} immersive endScreenUrl={day1EndCard.url} endScreenAlt="Day 1 Ar-Raheem end card" />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 1 clip/ }));
    await flush();
    expect(screen.queryByRole("img", { name: "Day 1 Ar-Raheem end card" })).toBeNull();
    expect(screen.queryByRole("group", { name: "End card actions" })).toBeNull();
    expect(players[0].opts.playerVars.fs).toBe(0);
    expect(players[0].opts.playerVars.loop).toBe(0);
    act(() => players[0].opts.events.onStateChange({ data: 1 }));
    expect(screen.queryByRole("img", { name: "Day 1 Ar-Raheem end card" })).toBeNull();
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    const image = screen.getByRole("img", { name: "Day 1 Ar-Raheem end card" }) as HTMLImageElement;
    expect(image.getAttribute("src")).toBe(day1EndCard.url);
    expect(image.className).toContain("object-contain");
    expect(image.className).toContain("h-full");
    expect(screen.getByRole("region", { name: "Day 1 video clip" }).className).toContain("h-dvh");
    expect(screen.queryByRole("button", { name: "Enter fullscreen" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Tap for sound/ })).toBeNull();
    const actions = screen.getByRole("group", { name: "End card actions" });
    expect([...actions.querySelectorAll("button")].map((b) => b.textContent?.trim())).toEqual(["Play Again", "Share", "Ramadan Journey"]);
    expect(actions.className).toContain("shrink-0");
    expect(actions.className).toContain("sm:grid-cols-3");
    expect(image.parentElement?.parentElement?.className).toContain("min-h-0");
    await flush();
    expect(screen.getByRole("img", { name: "Day 1 Ar-Raheem end card" })).toBe(image);
    fireEvent.click(screen.getByRole("button", { name: "Ramadan Journey" }));
    expect(onContinue).toHaveBeenCalledOnce();
    const share = vi.fn().mockResolvedValue(undefined);
    (navigator as any).share = share;
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Share" })); });
    expect(share).toHaveBeenCalledWith({ url: "https://youtu.be/PQLszZ75Yb0" });
    delete (navigator as any).share;
    expect(screen.getByRole("img", { name: "Day 1 Ar-Raheem end card" })).toBe(image);
    fireEvent.click(screen.getByRole("button", { name: "Play Again" }));
    expect(screen.queryByRole("img", { name: "Day 1 Ar-Raheem end card" })).toBeNull();
    expect(players[0].seek).toHaveBeenCalledWith(0, true);
    expect(players[0].play).toHaveBeenCalled();
  });

  it("does not show an end card in the regular Ramadan player", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="Day 1" onContinue={() => {}} endScreenUrl={day1EndCard.url} />);
    fireEvent.click(screen.getByRole("button", { name: /Play the Day 1 clip/ }));
    await flush();
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("button", { name: /Continue to the Ramadan Journey/ })).toBeTruthy();
    expect(players[0].opts.playerVars.fs).toBeUndefined();
  });

  it("souk clip: separate naming/marker, watch-on-YouTube fallback on error, shares its own link", async () => {
    installYT();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });
    render(<YouTubePlayer videoId="3ZHDlNTTW1w" day={1} title="t" onContinue={() => {}} immersive clipKey="souk" clipLabel="Ramadan Calendar Experience video" watchUrl="https://youtu.be/3ZHDlNTTW1w" endScreenUrl="/end.png" />);
    fireEvent.click(screen.getByRole("button", { name: "Play the Ramadan Calendar Experience video" }));
    await flush();
    expect(players[0].opts.videoId).toBe("3ZHDlNTTW1w");
    expect(screen.getByRole("button", { name: /Enter fullscreen/ })).toBeTruthy();
    act(() => players[0].opts.events.onStateChange({ data: 0 }));
    expect(localStorage.getItem("buka-clip-watched-souk")).toBe("1");
    expect(localStorage.getItem("buka-clip-watched-day-1")).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Share/ })); });
    expect(writeText).toHaveBeenCalledWith("https://youtu.be/3ZHDlNTTW1w");
    fireEvent.click(screen.getByRole("button", { name: /Play Again/ }));
    expect(screen.queryByAltText(/Ar-Raheem|end card/)).toBeNull();
    act(() => players[0].opts.events.onError({ data: 150 }));
    expect(screen.getByRole("link", { name: "Watch on YouTube" }).getAttribute("href")).toBe("https://youtu.be/3ZHDlNTTW1w");
  });

  it("default Day clips keep Day naming and no YouTube fallback link", async () => {
    installYT();
    render(<YouTubePlayer videoId="PQLszZ75Yb0" day={1} title="t" onContinue={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Play the Day 1 clip" }));
    await flush();
    act(() => players[0].opts.events.onError({ data: 150 }));
    expect(screen.queryByRole("link", { name: "Watch on YouTube" })).toBeNull();
  });
});
