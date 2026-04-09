"use client";

import { useEffect, useState, useTransition } from "react";

const STORAGE_KEYS = {
  monthNotes: "wall-calendar:month-notes",
  rangeNotes: "wall-calendar:range-notes",
  preferences: "wall-calendar:preferences",
};

const WEEK_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const RINGS = Array.from({ length: 18 }, (_, index) => index);

const MONTH_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "long" });
const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});
const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
const FULL_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const PALETTES = [
  {
    id: "alpine",
    label: "Glacier",
    mood: "Crisp ridgelines, clear plans, and room for the week to breathe.",
    accent: "#1990dd",
    accentDeep: "#0a69a6",
    accentSoft: "#d7ebfb",
    ink: "#12263b",
    skyTop: "#edf4ff",
    skyBottom: "#b8cae3",
    ridgeBack: "#8fa2b6",
    ridgeMid: "#58718d",
    ridgeFront: "#203750",
    highlight: "#f5c278",
    paper: "#fffdf9",
    note: "#fff6df",
  },
  {
    id: "sage",
    label: "Meadow",
    mood: "A lighter print treatment for spring planning and quiet momentum.",
    accent: "#4d9b74",
    accentDeep: "#2a6f51",
    accentSoft: "#dfefe5",
    ink: "#163126",
    skyTop: "#eff8f3",
    skyBottom: "#c2d7cb",
    ridgeBack: "#9fb2a4",
    ridgeMid: "#607a6b",
    ridgeFront: "#2f4a3f",
    highlight: "#f0cb83",
    paper: "#fffdf8",
    note: "#f7f4dc",
  },
  {
    id: "solstice",
    label: "Solstice",
    mood: "Warm light, sharper contrast, and a more energetic seasonal print.",
    accent: "#e2813b",
    accentDeep: "#b65a21",
    accentSoft: "#fde9db",
    ink: "#392116",
    skyTop: "#fff1e3",
    skyBottom: "#dfb78d",
    ridgeBack: "#b08972",
    ridgeMid: "#84563e",
    ridgeFront: "#4b2c20",
    highlight: "#fff0a3",
    paper: "#fffdfa",
    note: "#fff4d8",
  },
  {
    id: "canyon",
    label: "Canyon",
    mood: "Deeper tones for autumn and winter months that want more drama.",
    accent: "#cb6b57",
    accentDeep: "#8f4336",
    accentSoft: "#f7dfd7",
    ink: "#341f1d",
    skyTop: "#fff3ef",
    skyBottom: "#d8b2a8",
    ridgeBack: "#b1918a",
    ridgeMid: "#81574d",
    ridgeFront: "#4c302b",
    highlight: "#f0ce91",
    paper: "#fffdf9",
    note: "#fff0d8",
  },
];

function normalizeDate(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function firstOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addDays(date, amount) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return normalizeDate(nextDate);
}

function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function getCalendarStart(month) {
  const firstDay = firstOfMonth(month);
  const weekdayIndex = (firstDay.getDay() + 6) % 7;
  return addDays(firstDay, -weekdayIndex);
}

function isSameDay(left, right) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function isBetween(date, start, end) {
  const time = date.getTime();
  return time > start.getTime() && time < end.getTime();
}

function countInclusiveDays(start, end) {
  const dayLength = 1000 * 60 * 60 * 24;
  return Math.round((end.getTime() - start.getTime()) / dayLength) + 1;
}

function countWords(value) {
  const trimmedValue = value.trim();
  return trimmedValue ? trimmedValue.split(/\s+/).length : 0;
}

function getSuggestedPaletteId(monthIndex) {
  if (monthIndex <= 1 || monthIndex === 11) {
    return "alpine";
  }

  if (monthIndex >= 2 && monthIndex <= 4) {
    return "sage";
  }

  if (monthIndex >= 5 && monthIndex <= 7) {
    return "solstice";
  }

  return "canyon";
}

function getPaletteById(id) {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[0];
}

function formatDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatMonthKey(date) {
  return formatDateKey(date).slice(0, 7);
}

function parseDateKey(value) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (![year, month, day].every(Number.isFinite)) {
    return null;
  }

  return normalizeDate(new Date(year, month - 1, day));
}

function parseMonthKey(value) {
  if (!value) {
    return null;
  }

  const [year, month] = value.split("-").map(Number);

  if (![year, month].every(Number.isFinite)) {
    return null;
  }

  return new Date(year, month - 1, 1);
}

function buildRangeKey(start, end) {
  return `${formatDateKey(start)}__${formatDateKey(end)}`;
}

function getCalendarDays(visibleMonth, today) {
  const calendarStart = getCalendarStart(visibleMonth);

  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(calendarStart, index);
    const weekdayIndex = (date.getDay() + 6) % 7;

    return {
      date,
      inMonth: date.getMonth() === visibleMonth.getMonth(),
      isWeekend: weekdayIndex >= 5,
      isToday: isSameDay(date, today),
    };
  });
}

function formatRangeSummary(start, end) {
  if (!start) {
    return "Pick a day to start planning your next date range.";
  }

  if (!end) {
    return `Start locked on ${SHORT_DATE_FORMATTER.format(
      start,
    )}. Tap a second date to finish the span.`;
  }

  const sameMonth =
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();
  const sameYear = start.getFullYear() === end.getFullYear();

  if (sameMonth) {
    return `${MONTH_FORMATTER.format(start)} ${start.getDate()}-${end.getDate()}, ${start.getFullYear()}`;
  }

  if (sameYear) {
    return `${SHORT_DATE_FORMATTER.format(start)}-${SHORT_DATE_FORMATTER.format(end)}, ${start.getFullYear()}`;
  }

  return `${SHORT_DATE_FORMATTER.format(start)}, ${start.getFullYear()}-${SHORT_DATE_FORMATTER.format(end)}, ${end.getFullYear()}`;
}

function getSelectionHeadline(selection) {
  if (!selection.start) {
    return "Range selection is ready";
  }

  if (!selection.end) {
    return `Start chosen for ${SHORT_DATE_FORMATTER.format(selection.start)}`;
  }

  return `${countInclusiveDays(selection.start, selection.end)} day range selected`;
}

function getSelectionStep(selection) {
  if (!selection.start) {
    return "Step 1";
  }

  if (!selection.end) {
    return "Step 2";
  }

  return `${countInclusiveDays(selection.start, selection.end)} days`;
}

function createCssVars(palette) {
  return {
    "--accent": palette.accent,
    "--accent-deep": palette.accentDeep,
    "--accent-soft": palette.accentSoft,
    "--ink": palette.ink,
    "--paper": palette.paper,
    "--note": palette.note,
  };
}

function CalendarHeroArt({ palette }) {
  const gradientId = `sky-${palette.id}`;
  const glowId = `glow-${palette.id}`;

  return (
    <svg
      aria-hidden="true"
      className="hero-svg"
      viewBox="0 0 800 460"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
        <radialGradient id={glowId} cx="70%" cy="22%" r="40%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect fill={`url(#${gradientId})`} height="460" width="800" />
      <rect fill={`url(#${glowId})`} height="460" width="800" />
      <path
        d="M0 272C102 248 176 260 248 214C315 172 381 150 462 170C532 187 621 235 800 228V460H0Z"
        fill={palette.ridgeBack}
        opacity="0.92"
      />
      <path
        d="M0 312C108 300 192 252 312 228C436 201 536 238 642 224C721 214 773 194 800 180V460H0Z"
        fill={palette.ridgeMid}
      />
      <path
        d="M0 360C110 338 205 290 360 278C498 267 616 286 800 228V460H0Z"
        fill={palette.ridgeFront}
      />
      <path
        d="M392 304C498 266 578 231 800 194V460H301C309 389 335 340 392 304Z"
        fill="rgba(255,255,255,0.16)"
      />
      <path
        d="M415 287C474 255 516 244 575 238"
        fill="none"
        opacity="0.4"
        stroke="rgba(255,255,255,0.85)"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <circle cx="617" cy="112" fill={palette.highlight} opacity="0.84" r="31" />
      <g transform="translate(528 236)">
        <path
          d="M7 68C31 23 58 -2 111 -26"
          fill="none"
          opacity="0.55"
          stroke="rgba(255,255,255,0.55)"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <circle cx="28" cy="14" fill="#ef8a6a" r="9" />
        <path
          d="M18 29L47 41L35 63L12 52Z"
          fill={palette.accent}
          stroke="rgba(0,0,0,0.12)"
          strokeWidth="2"
        />
        <path
          d="M29 25L49 15"
          fill="none"
          stroke="#2f1e18"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <path
          d="M21 53L8 81"
          fill="none"
          stroke="#2f1e18"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <path
          d="M33 58L54 88"
          fill="none"
          stroke="#2f1e18"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <path
          d="M52 87L86 85"
          fill="none"
          stroke="rgba(255,255,255,0.85)"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}

export function WallCalendar() {
  const today = normalizeDate(new Date());
  const [visibleMonth, setVisibleMonth] = useState(() => firstOfMonth(today));
  const [selection, setSelection] = useState({
    start: null,
    end: null,
  });
  const [paletteId, setPaletteId] = useState(() =>
    getSuggestedPaletteId(today.getMonth()),
  );
  const [monthNotes, setMonthNotes] = useState({});
  const [rangeNotes, setRangeNotes] = useState({});
  const [hydrated, setHydrated] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    try {
      const savedMonthNotes = window.localStorage.getItem(STORAGE_KEYS.monthNotes);
      const savedRangeNotes = window.localStorage.getItem(STORAGE_KEYS.rangeNotes);
      const savedPreferences = window.localStorage.getItem(
        STORAGE_KEYS.preferences,
      );

      if (savedMonthNotes) {
        setMonthNotes(JSON.parse(savedMonthNotes));
      }

      if (savedRangeNotes) {
        setRangeNotes(JSON.parse(savedRangeNotes));
      }

      if (savedPreferences) {
        const parsed = JSON.parse(savedPreferences);
        const restoredMonth = parseMonthKey(parsed.visibleMonth);
        const restoredStart = parseDateKey(parsed.selectionStart);
        const restoredEnd = parseDateKey(parsed.selectionEnd);

        if (restoredMonth) {
          setVisibleMonth(restoredMonth);
        }

        if (restoredStart && restoredEnd) {
          setSelection(
            restoredStart.getTime() <= restoredEnd.getTime()
              ? { start: restoredStart, end: restoredEnd }
              : { start: restoredEnd, end: restoredStart },
          );
        } else if (restoredStart) {
          setSelection({ start: restoredStart, end: null });
        }

        if (parsed.paletteId && PALETTES.some((palette) => palette.id === parsed.paletteId)) {
          setPaletteId(parsed.paletteId);
        }
      }
    } catch {
      setMonthNotes({});
      setRangeNotes({});
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEYS.monthNotes,
      JSON.stringify(monthNotes),
    );
  }, [hydrated, monthNotes]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEYS.rangeNotes,
      JSON.stringify(rangeNotes),
    );
  }, [hydrated, rangeNotes]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEYS.preferences,
      JSON.stringify({
        visibleMonth: formatMonthKey(visibleMonth),
        selectionStart: selection.start ? formatDateKey(selection.start) : null,
        selectionEnd: selection.end ? formatDateKey(selection.end) : null,
        paletteId,
      }),
    );
  }, [hydrated, paletteId, selection, visibleMonth]);

  const palette = getPaletteById(paletteId);
  const calendarDays = getCalendarDays(visibleMonth, today);
  const monthKey = formatMonthKey(visibleMonth);
  const monthNote = monthNotes[monthKey] ?? "";
  const currentRangeKey =
    selection.start && selection.end
      ? buildRangeKey(selection.start, selection.end)
      : null;
  const rangeNote = currentRangeKey ? rangeNotes[currentRangeKey] ?? "" : "";
  const hasSavedRangeNote = Boolean(rangeNote.trim());
  const rangeSummary = formatRangeSummary(selection.start, selection.end);
  const monthLabel = MONTH_FORMATTER.format(visibleMonth).toUpperCase();
  const selectionHeadline = getSelectionHeadline(selection);
  const selectionStep = getSelectionStep(selection);

  function handleMonthShift(direction) {
    startTransition(() => {
      setVisibleMonth((currentMonth) => addMonths(currentMonth, direction));
    });
  }

  function handleTodayJump() {
    startTransition(() => {
      setVisibleMonth(firstOfMonth(today));
    });

    setSelection({ start: today, end: today });
  }

  function handleClearSelection() {
    setSelection({ start: null, end: null });
  }

  function handleDaySelect(date) {
    const nextDate = normalizeDate(date);

    setSelection((currentSelection) => {
      if (!currentSelection.start || currentSelection.end) {
        return { start: nextDate, end: null };
      }

      if (isSameDay(currentSelection.start, nextDate)) {
        return { start: nextDate, end: nextDate };
      }

      if (nextDate.getTime() < currentSelection.start.getTime()) {
        return { start: nextDate, end: currentSelection.start };
      }

      return { start: currentSelection.start, end: nextDate };
    });
  }

  function handleMonthNoteChange(value) {
    setMonthNotes((currentNotes) => ({
      ...currentNotes,
      [monthKey]: value,
    }));
  }

  function handleRangeNoteChange(value) {
    if (!currentRangeKey) {
      return;
    }

    setRangeNotes((currentNotes) => ({
      ...currentNotes,
      [currentRangeKey]: value,
    }));
  }

  return (
    <section className="calendar-sheet" style={createCssVars(palette)}>
      <div className="calendar-shadow" />

      <div className="binding-rings" aria-hidden="true">
        {RINGS.map((ring) => (
          <span className="ring" key={ring} />
        ))}
      </div>
      <div className="binding-hook" aria-hidden="true" />

      <div className={`calendar-paper ${isPending ? "is-turning" : ""}`}>
        <header className="hero-panel">
          <div className="hero-art">
            <CalendarHeroArt palette={palette} />
          </div>

          <div className="hero-overlay">
            <div className="hero-topline">
              <span className="hero-chip">Field Journal Edition</span>
              <span className="hero-chip subdued">
                {hydrated ? "Autosaved locally" : "Loading your notes"}
              </span>
            </div>

            <div className="hero-bottomline">
              <div className="hero-caption">
                <p>{palette.mood}</p>
                <span>{rangeSummary}</span>
              </div>

              <div className="hero-stamp">
                <span className="hero-year">{visibleMonth.getFullYear()}</span>
                <strong className="hero-month">{monthLabel}</strong>
                <small className="hero-palette">{palette.label} print</small>
              </div>
            </div>
          </div>
        </header>

        <div className="calendar-toolbar">
          <div className="toolbar-group">
            <button
              aria-label="Go to previous month"
              className="toolbar-button icon-button"
              onClick={() => handleMonthShift(-1)}
              type="button"
            >
              &#8249;
            </button>

            <div className="toolbar-title">
              <strong>{MONTH_YEAR_FORMATTER.format(visibleMonth)}</strong>
              <span>Monday-first range picker with a print-inspired layout.</span>
            </div>

            <button
              aria-label="Go to next month"
              className="toolbar-button icon-button"
              onClick={() => handleMonthShift(1)}
              type="button"
            >
              &#8250;
            </button>
          </div>

          <div className="toolbar-actions">
            <button
              className="toolbar-button"
              onClick={handleTodayJump}
              type="button"
            >
              Today
            </button>
            <button
              className="toolbar-button subtle"
              onClick={handleClearSelection}
              type="button"
            >
              Clear range
            </button>
          </div>
        </div>

        <div className="palette-row" aria-label="Color palette switcher">
          {PALETTES.map((themeOption) => (
            <button
              className={`palette-button ${
                themeOption.id === paletteId ? "is-active" : ""
              }`}
              key={themeOption.id}
              onClick={() => setPaletteId(themeOption.id)}
              type="button"
            >
              <span
                className="palette-swatch"
                style={{ "--swatch-color": themeOption.accent }}
              />
              {themeOption.label}
            </button>
          ))}
        </div>

        <div className="calendar-body">
          <aside className="notes-panel">
            <section className="note-card">
              <div className="panel-heading">
                <div>
                  <p className="panel-label">Month Notes</p>
                  <h2>{MONTH_FORMATTER.format(visibleMonth)} memo</h2>
                </div>
                <span>{countWords(monthNote)} words</span>
              </div>

              <textarea
                aria-label={`Notes for ${MONTH_YEAR_FORMATTER.format(visibleMonth)}`}
                onChange={(event) => handleMonthNoteChange(event.target.value)}
                placeholder={`Capture reminders, goals, and loose thoughts for ${MONTH_FORMATTER.format(visibleMonth)}.`}
                value={monthNote}
              />
            </section>

            <section className="note-card sticky">
              <div className="panel-heading">
                <div>
                  <p className="panel-label">Selected Range</p>
                  <h2>
                    {selection.start && selection.end
                      ? "Attached note"
                      : "Waiting for a completed span"}
                  </h2>
                </div>
                <span>
                  {selection.start && selection.end
                    ? `${countInclusiveDays(selection.start, selection.end)} days`
                    : selection.start
                      ? "Choose an end date"
                      : "No range yet"}
                </span>
              </div>

              <p className="range-preview">{rangeSummary}</p>

              <textarea
                aria-label="Notes attached to the selected date range"
                disabled={!currentRangeKey}
                onChange={(event) => handleRangeNoteChange(event.target.value)}
                placeholder={
                  currentRangeKey
                    ? "Attach a note to this selected range."
                    : "Select both a start date and an end date to unlock range notes."
                }
                value={currentRangeKey ? rangeNote : ""}
              />
            </section>

            <p className="notes-meta">
              Stored in localStorage to keep the solution frontend-only and easy
              to review.
            </p>
          </aside>

          <section className="grid-panel">
            <div className="range-banner">
              <div>
                <strong>{selectionHeadline}</strong>
                <span>
                  {selection.start && selection.end
                    ? `${rangeSummary}${hasSavedRangeNote ? " - Note attached" : " - Add a note for more context."}`
                    : rangeSummary}
                </span>
              </div>
              <div className="selection-badge">{selectionStep}</div>
            </div>

            <div className="weekday-row" aria-hidden="true">
              {WEEK_DAYS.map((weekday) => (
                <span className="weekday-pill" key={weekday}>
                  {weekday}
                </span>
              ))}
            </div>

            <div className="calendar-grid">
              {calendarDays.map((calendarDay) => {
                const isRangeStart = Boolean(
                  selection.start && isSameDay(calendarDay.date, selection.start),
                );
                const isRangeEnd = Boolean(
                  selection.end && isSameDay(calendarDay.date, selection.end),
                );
                const isSingleDay = Boolean(
                  selection.start &&
                    selection.end &&
                    isSameDay(selection.start, selection.end) &&
                    isSameDay(calendarDay.date, selection.start),
                );
                const isInRange = Boolean(
                  selection.start &&
                    selection.end &&
                    isBetween(calendarDay.date, selection.start, selection.end),
                );
                const isRangeEdge =
                  isRangeStart || isRangeEnd || (isRangeStart && !selection.end);
                const caption = isSingleDay
                  ? "Single day"
                  : isRangeStart && !isRangeEnd
                    ? "Start"
                    : isRangeEnd
                      ? "End"
                      : calendarDay.isToday
                        ? "Today"
                        : !calendarDay.inMonth
                          ? MONTH_FORMATTER.format(calendarDay.date).slice(0, 3)
                          : "";

                return (
                  <button
                    aria-label={FULL_DATE_FORMATTER.format(calendarDay.date)}
                    aria-pressed={isRangeEdge || isInRange}
                    className={[
                      "day-cell",
                      calendarDay.inMonth ? "" : "outside-month",
                      calendarDay.isWeekend ? "weekend" : "",
                      calendarDay.isToday ? "today" : "",
                      isInRange ? "in-range" : "",
                      isRangeEdge ? "range-edge" : "",
                      isSingleDay ? "single-day" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    key={formatDateKey(calendarDay.date)}
                    onClick={() => handleDaySelect(calendarDay.date)}
                    type="button"
                  >
                    <span className="day-dot" />
                    <span className="day-number">{calendarDay.date.getDate()}</span>
                    {caption ? <span className="day-caption">{caption}</span> : null}
                    {hasSavedRangeNote && (isRangeStart || isRangeEnd) ? (
                      <span className="day-note-indicator">Note saved</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="grid-footer">
              <div className="legend">
                <span className="legend-item">
                  <span className="legend-swatch start" />
                  Range edge
                </span>
                <span className="legend-item">
                  <span className="legend-swatch middle" />
                  In range
                </span>
                <span className="legend-item">
                  <span className="legend-swatch today" />
                  Today
                </span>
              </div>
              <span className="grid-status">
                {Object.keys(rangeNotes).length} saved range notes
              </span>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
