"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Weather } from "@/lib/weather";
import { weatherRefreshSeconds } from "@/lib/weather-settings";

const savedCity = () => {
  const value = document.cookie.match(/(?:^|; )city=([^;]*)/)?.[1];
  try {
    const city = value ? decodeURIComponent(value).trim() : "";
    return city && city.length <= 100 ? city : "Stockholm";
  } catch {
    return "Stockholm";
  }
};

const refreshMs = weatherRefreshSeconds * 1_000;
const storageKey = (city: string) => `gallery-weather:${city}`;

type WeatherReading = { weather: Weather | null; message: string; refreshAt: number };

function restoreWeather(city: string): WeatherReading | null {
  try {
    const reading = JSON.parse(localStorage.getItem(storageKey(city)) ?? "null") as WeatherReading | null;
    if (reading && Number.isFinite(reading.refreshAt) && typeof reading.message === "string") return reading;
  } catch {
    // Weather still works if browser storage is unavailable.
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem("gallery-last-weather") ?? "null") as
      { city: string; weather: Weather } | null;
    return saved?.city === city && saved.weather
      ? { weather: saved.weather, message: "Showing last available weather", refreshAt: 0 }
      : null;
  } catch {
    return null;
  }
}

function rememberWeather(city: string, reading: WeatherReading) {
  try {
    localStorage.setItem(storageKey(city), JSON.stringify(reading));
  } catch {
    // The current page can still show the weather when storage is unavailable.
  }
}

export function WeatherWidget({ active, pathname }: { active: boolean; pathname: string | null }) {
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<{ city: string } | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [message, setMessage] = useState("Loading weather…");

  useEffect(() => {
    if (!active) return;
    const city = (selection?.city ?? savedCity()).replace(/\s+/g, " ").toLowerCase();
    const controller = new AbortController();
    let reading = restoreWeather(city);
    let pending = false;
    let timer: number;

    const show = (result: WeatherReading) => {
      setWeather(result.weather);
      setMessage(result.message);
    };

    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(load, delay);
    };

    const load = async () => {
      if (pending || controller.signal.aborted) return;
      const saved = restoreWeather(city);
      if (saved && (!reading || saved.refreshAt > reading.refreshAt)) reading = saved;
      if (reading) {
        show(reading);
        const remaining = reading.refreshAt - Date.now();
        if (remaining > 0) {
          schedule(remaining);
          return;
        }
      }
      if (document.hidden) return;

      const unavailable = reading?.weather
        ? { weather: reading.weather, message: "Showing last available weather" }
        : { weather: null, message: "Weather is temporarily unavailable" };
      let result: Omit<WeatherReading, "refreshAt"> = unavailable;
      pending = true;
      try {
        const response = await fetch(
          `/api/weather?city=${encodeURIComponent(city)}`,
          { signal: controller.signal },
        );
        if (response.status === 404) {
          result = { weather: null, message: "City not found" };
        } else if (response.ok) {
          result = { weather: await response.json() as Weather, message: "" };
        }
      } catch {
        // Show the last reading if the request fails.
      } finally {
        pending = false;
      }
      if (controller.signal.aborted) return;
      reading = { ...result, refreshAt: Date.now() + refreshMs };
      rememberWeather(city, reading);
      show(reading);
      schedule(refreshMs);
    };

    const onVisibilityChange = () => {
      if (!document.hidden) void load();
    };
    schedule(0);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active, selection]);

  const submit = (event: FormEvent) => {
    event.preventDefault();

    const city = query.trim();
    if (!city || city.length > 100) return;

    document.cookie = `city=${encodeURIComponent(city)}; max-age=155520000; SameSite=Lax; path=/`;
    setWeather(null);
    setMessage("Loading weather…");
    setSelection({ city });
    setQuery("");
  };

  const condition = weather?.weather[0];

  return (
    <div className="wcontainer" hidden={!active}>
      {/* Restart the CSS animations without resetting the weather state or refresh timer. */}
      <div className="bottom-banner" key={pathname ?? undefined}>
        <section className="ajax-section">
          <div className="cities">
            {weather && (
              <li className="city">
                <div className="city-info">
                  <h2
                    className="city-name"
                    data-name={`${weather.name},${weather.sys.country}`}
                  >
                    <span>{weather.name}</span>
                    <sup>{weather.sys.country}</sup>
                  </h2>
                  <div className="city-temp">{Math.round(weather.main.temp)}<sup>°C</sup></div>
                  <figcaption>{condition?.description}</figcaption>
                  <figure>
                    <img
                      className="city-icon"
                      src={`https://openweathermap.org/img/wn/${condition?.icon}@2x.png`}
                      alt={condition?.description ?? "Weather icon"}
                    />
                  </figure>
                </div>
              </li>
            )}
          </div>
        </section>
        <form onSubmit={submit}>
          <input
            id="search"
            placeholder="Search for a city"
            aria-label="City"
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="search-button" aria-label="Search">
            <i className="fas fa-search" style={{ color: "#c0bfbc" }} />
          </button>
          <span className="msg" role="status">{message}</span>
        </form>
      </div>
    </div>
  );
}
