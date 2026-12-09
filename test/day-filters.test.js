"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { dayKey, isHoliday, dayMatchesFilter } = require("../day-filters.js");

/** Local noon avoids DST edge cases when parsing YYYY-MM-DD. */
function d(iso) {
  return new Date(`${iso}T12:00:00`);
}

describe("day-filters holidays vs weekday chips", () => {
  // 2026-12-25 is a Friday (festivo on a laborable weekday)
  const fridayHoliday = "2026-12-25";
  const fridayNormal = "2026-12-18"; // Friday
  const mondayHoliday = "2026-12-07"; // Monday — treat as festivo in tests
  const mondayNormal = "2026-12-14"; // Monday
  const wednesdayHoliday = "2026-12-09"; // Wednesday festivo
  const wednesdayNormal = "2026-12-16";
  const saturday = "2026-12-26";
  const sunday = "2026-12-27";

  const holidays = [fridayHoliday, mondayHoliday, wednesdayHoliday];

  it("keeps root and docker day-filters.js in sync", () => {
    const root = fs.readFileSync(path.join(__dirname, "..", "day-filters.js"), "utf8");
    const docker = fs.readFileSync(path.join(__dirname, "..", "docker", "day-filters.js"), "utf8");
    assert.equal(root, docker);
  });

  it("dayKey formats YYYY-MM-DD", () => {
    assert.equal(dayKey(d(fridayHoliday)), fridayHoliday);
  });

  it("isHoliday detects listed days only", () => {
    assert.equal(isHoliday(holidays, d(fridayHoliday)), true);
    assert.equal(isHoliday(holidays, d(fridayNormal)), false);
    assert.equal(isHoliday([], d(fridayHoliday)), false);
  });

  it("excludes festivos from Laborables (weekdays)", () => {
    assert.equal(dayMatchesFilter("weekdays", holidays, d(fridayNormal)), true);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(fridayHoliday)), false);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(mondayNormal)), true);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(mondayHoliday)), false);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(wednesdayNormal)), true);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(wednesdayHoliday)), false);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(saturday)), false);
    assert.equal(dayMatchesFilter("weekdays", holidays, d(sunday)), false);
  });

  it("excludes festivos from Lun/Mar/Mié/… weekday chips", () => {
    // Mon=1 … Fri=5, Sat=6, Sun=0
    assert.equal(dayMatchesFilter("1", holidays, d(mondayNormal)), true);
    assert.equal(dayMatchesFilter("1", holidays, d(mondayHoliday)), false);

    assert.equal(dayMatchesFilter("3", holidays, d(wednesdayNormal)), true);
    assert.equal(dayMatchesFilter("3", holidays, d(wednesdayHoliday)), false);

    assert.equal(dayMatchesFilter("5", holidays, d(fridayNormal)), true);
    assert.equal(dayMatchesFilter("5", holidays, d(fridayHoliday)), false);

    // Wrong weekday chip must not match even if holiday
    assert.equal(dayMatchesFilter("2", holidays, d(mondayHoliday)), false);
    assert.equal(dayMatchesFilter("4", holidays, d(wednesdayHoliday)), false);
  });

  it("still includes festivos in Finde+festivo and Festivos", () => {
    assert.equal(dayMatchesFilter("holidays", holidays, d(fridayHoliday)), true);
    assert.equal(dayMatchesFilter("holidays", holidays, d(fridayNormal)), false);
    assert.equal(dayMatchesFilter("weekend_hol", holidays, d(fridayHoliday)), true);
    assert.equal(dayMatchesFilter("weekend_hol", holidays, d(saturday)), true);
    assert.equal(dayMatchesFilter("weekend_hol", holidays, d(fridayNormal)), false);
  });

  it("Finde ignores mid-week festivos", () => {
    assert.equal(dayMatchesFilter("weekend", holidays, d(fridayHoliday)), false);
    assert.equal(dayMatchesFilter("weekend", holidays, d(saturday)), true);
  });
});
