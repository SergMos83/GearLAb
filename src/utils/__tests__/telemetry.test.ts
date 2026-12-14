import { afterEach, describe, expect, it, vi } from "vitest";

describe("trackGearEvent", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("posts fire-and-forget payload with keepalive and telegram header", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response("{}")));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("VITE_API_BASE_URL", "https://example.test");
    vi.stubGlobal("window", {
      Telegram: {
        WebApp: {
          initData: "init-data-xyz",
          initDataUnsafe: { user: { id: 42 } },
        },
      },
    });

    const { trackGearEvent } = await import("../telemetry");
    trackGearEvent("calc_result", { ratio: 2.94 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://example.test/api/v1/events");
    expect(init.method).toBe("POST");
    expect(init.keepalive).toBe(true);
    const headers = init.headers as Record<string, string>;
    expect(headers["x-telegram-init-data"]).toBe("init-data-xyz");
    const body = JSON.parse(init.body as string);
    expect(body).toEqual({
      app_name: "gears",
      event_name: "calc_result",
      user_id: 42,
      meta: { ratio: 2.94 },
    });

    // open_app is deduplicated within the session.
    trackGearEvent("open_app");
    trackGearEvent("open_app");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
