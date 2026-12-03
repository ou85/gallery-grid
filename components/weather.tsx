"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Weather } from "@/lib/weather";

const savedCity = () => {
  const value = document.cookie.match(/(?:^|; )city=([^;]*)/)?.[1];
  try {
    const city = value ? decodeURIComponent(value).trim() : "";
    return city && city.length <= 100 ? city : "Stockholm";
  } catch {
    return "Stockholm";
  }
};

const weatherStorageKey = "gallery-last-weather";

function restoreWeather(city: string): Weather | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(weatherStorageKey) ?? "null") as
      { city: string; weather: Weather } | null;
    return saved?.city === city ? saved.weather : null;
  } catch {
    return null;
  }
}

function rememberWeather(city: string, weather: Weather) {
  try {
    sessionStorage.setItem(weatherStorageKey, JSON.stringify({ city, weather }));
  } catch {
    // The current page can still show the weather when storage is unavailable.
  }
}

export function WeatherWidget() {
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<{ city: string } | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [message, setMessage] = useState("Loading weather…");

  useEffect(() => {
    const city = (selection?.city ?? savedCity()).replace(/\s+/g, " ").toLowerCase();
    const controller = new AbortController();
    let lastWeather = restoreWeather(city);
    let pending = false;

    const showUnavailable = () => {
      if (controller.signal.aborted) return;
      setWeather(lastWeather);
      setMessage(lastWeather ? "Showing last available weather" : "Weather is temporarily unavailable");
    };

    const load = async () => {
      if (pending || controller.signal.aborted) return;
      pending = true;
      try {
        const response = await fetch(
          `/api/weather?city=${encodeURIComponent(city)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (controller.signal.aborted) return;
        if (response.status === 404) {
          setWeather(null);
          setMessage("City not found");
          return;
        }
        if (!response.ok) {
          showUnavailable();
          return;
        }
        const result: Weather = await response.json();
        if (!controller.signal.aborted) {
          lastWeather = result;
          rememberWeather(city, result);
          setWeather(result);
          setMessage("");
        }
      } catch {
        showUnavailable();
      } finally {
        pending = false;
      }
    };

    void load();
    const timer = window.setInterval(load, 900_000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [selection]);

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
    <div className="wcontainer">
      <div className="bottom-banner">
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
