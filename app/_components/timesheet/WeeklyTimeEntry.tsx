"use client";

import { useMemo, useState } from "react";

export type WeekDay = {
  dateLabel: string;
  dayLabel: string;
  isoDate: string;
};

type DailyEntry = {
  costCode: string;
  hours: string;
  jobBucket: string;
  notes: string;
};

type WeeklyTimeEntryProps = {
  days: WeekDay[];
};

const jobBuckets = [
  "Highland Yard Expansion / Project Labor",
  "North Lot Drainage / Project Labor",
  "General Conditions",
  "General Admin",
  "Business Development",
];

const costCodes = [
  "03-110 Concrete",
  "31-220 Earthwork",
  "00-210 Site Supervision",
  "00-310 Equipment Support",
];

function emptyEntry(): DailyEntry {
  return { costCode: "", hours: "", jobBucket: "", notes: "" };
}

export function WeeklyTimeEntry({ days }: WeeklyTimeEntryProps) {
  const [sameJob, setSameJob] = useState(true);
  const [sameCostCode, setSameCostCode] = useState(true);
  const [sameHours, setSameHours] = useState(false);
  const [weeklyJob, setWeeklyJob] = useState("");
  const [weeklyCostCode, setWeeklyCostCode] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("");
  const [entries, setEntries] = useState<Record<string, DailyEntry>>(() =>
    Object.fromEntries(days.map((day) => [day.isoDate, emptyEntry()])),
  );
  const [status, setStatus] = useState("");

  const totalHours = useMemo(
    () =>
      days.reduce((total, day) => {
        const value = sameHours ? weeklyHours : entries[day.isoDate]?.hours;
        return total + (Number(value) || 0);
      }, 0),
    [days, entries, sameHours, weeklyHours],
  );

  function updateEntry(isoDate: string, field: keyof DailyEntry, value: string) {
    setEntries((current) => ({
      ...current,
      [isoDate]: { ...(current[isoDate] ?? emptyEntry()), [field]: value },
    }));
    setStatus("");
  }

  function toggleSharedField(
    checked: boolean,
    field: "jobBucket" | "costCode" | "hours",
    sharedValue: string,
    setShared: (value: boolean) => void,
  ) {
    setShared(checked);

    if (!checked && sharedValue) {
      setEntries((current) =>
        Object.fromEntries(
          days.map((day) => [
            day.isoDate,
            { ...(current[day.isoDate] ?? emptyEntry()), [field]: sharedValue },
          ]),
        ),
      );
    }

    setStatus("");
  }

  function saveWeek() {
    const incompleteDay = days.find((day) => {
      const entry = entries[day.isoDate] ?? emptyEntry();
      const hours = sameHours ? weeklyHours : entry.hours;

      if (!hours || Number(hours) === 0) {
        return false;
      }

      return !(sameJob ? weeklyJob : entry.jobBucket) || !(sameCostCode ? weeklyCostCode : entry.costCode);
    });

    if (incompleteDay) {
      setStatus(`Choose a job/bucket and cost code for ${incompleteDay.dayLabel}.`);
      return;
    }

    if (totalHours === 0) {
      setStatus("Enter hours for at least one day.");
      return;
    }

    setStatus(`${totalHours.toFixed(2)} hours are ready to save for this week.`);
  }

  return (
    <div className="weekly-entry">
      <section className="weekly-defaults" aria-labelledby="weekly-defaults-title">
        <div className="weekly-defaults-heading">
          <div>
            <p className="eyebrow">Weekly Defaults</p>
            <h3 id="weekly-defaults-title">Choose once, enter the week</h3>
          </div>
          <strong>{totalHours.toFixed(2)} hours</strong>
        </div>

        <div className="weekly-default-grid">
          <div className="weekly-default-field">
            <label htmlFor="weekly-job">Job or bucket</label>
            <select id="weekly-job" onChange={(event) => setWeeklyJob(event.currentTarget.value)} value={weeklyJob}>
              <option value="">Select job or bucket</option>
              {jobBuckets.map((option) => <option key={option}>{option}</option>)}
            </select>
            <label className="weekly-toggle">
              <input
                checked={sameJob}
                onChange={(event) => toggleSharedField(event.currentTarget.checked, "jobBucket", weeklyJob, setSameJob)}
                type="checkbox"
              />
              <span>Use same job/bucket for the week</span>
            </label>
          </div>

          <div className="weekly-default-field">
            <label htmlFor="weekly-cost-code">Cost code</label>
            <select
              id="weekly-cost-code"
              onChange={(event) => setWeeklyCostCode(event.currentTarget.value)}
              value={weeklyCostCode}
            >
              <option value="">Select cost code</option>
              {costCodes.map((option) => <option key={option}>{option}</option>)}
            </select>
            <label className="weekly-toggle">
              <input
                checked={sameCostCode}
                onChange={(event) =>
                  toggleSharedField(event.currentTarget.checked, "costCode", weeklyCostCode, setSameCostCode)
                }
                type="checkbox"
              />
              <span>Use same cost code for the week</span>
            </label>
          </div>

          <div className="weekly-default-field">
            <label htmlFor="weekly-hours">Hours per day</label>
            <input
              disabled={!sameHours}
              id="weekly-hours"
              min="0"
              onChange={(event) => setWeeklyHours(event.currentTarget.value)}
              placeholder={sameHours ? "8.00" : "Set hours by day below"}
              step="0.25"
              type="number"
              value={weeklyHours}
            />
            <label className="weekly-toggle">
              <input
                checked={sameHours}
                onChange={(event) => toggleSharedField(event.currentTarget.checked, "hours", weeklyHours, setSameHours)}
                type="checkbox"
              />
              <span>Enter same hours for the week</span>
            </label>
          </div>
        </div>
      </section>

      <section className="weekly-days" aria-label="Daily time entries">
        <div className="weekly-days-header" aria-hidden="true">
          <span>Day</span>
          <span>Job / bucket</span>
          <span>Cost code</span>
          <span>Hours</span>
          <span>Notes</span>
        </div>

        {days.map((day) => {
          const entry = entries[day.isoDate] ?? emptyEntry();

          return (
            <div className="weekly-day-row" key={day.isoDate}>
              <div className="weekly-day-label">
                <strong>{day.dayLabel}</strong>
                <span>{day.dateLabel}</span>
              </div>

              {sameJob ? (
                <div className="weekly-inherited-value" data-label="Job / bucket">{weeklyJob || "Not selected"}</div>
              ) : (
                <label>
                  <span>Job / bucket</span>
                  <select value={entry.jobBucket} onChange={(event) => updateEntry(day.isoDate, "jobBucket", event.currentTarget.value)}>
                    <option value="">Select</option>
                    {jobBuckets.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
              )}

              {sameCostCode ? (
                <div className="weekly-inherited-value" data-label="Cost code">{weeklyCostCode || "Not selected"}</div>
              ) : (
                <label>
                  <span>Cost code</span>
                  <select value={entry.costCode} onChange={(event) => updateEntry(day.isoDate, "costCode", event.currentTarget.value)}>
                    <option value="">Select</option>
                    {costCodes.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
              )}

              {sameHours ? (
                <div className="weekly-inherited-value weekly-hours-value" data-label="Hours">{weeklyHours || "0.00"}</div>
              ) : (
                <label>
                  <span>Hours</span>
                  <input
                    min="0"
                    onChange={(event) => updateEntry(day.isoDate, "hours", event.currentTarget.value)}
                    placeholder="0.00"
                    step="0.25"
                    type="number"
                    value={entry.hours}
                  />
                </label>
              )}

              <label>
                <span>Notes</span>
                <input
                  onChange={(event) => updateEntry(day.isoDate, "notes", event.currentTarget.value)}
                  placeholder="Optional"
                  type="text"
                  value={entry.notes}
                />
              </label>
            </div>
          );
        })}
      </section>

      <div className="weekly-entry-actions">
        <p aria-live="polite">{status}</p>
        <button onClick={saveWeek} type="button">Save week</button>
      </div>
    </div>
  );
}
