/**
 * Pure day / holiday filter helpers shared by the app and unit tests.
 * Browser: attaches to globalThis.PTTDayFilters
 * Node: module.exports
 */
(function (root) {
  "use strict";

  function dayKey(d) {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  }

  function isHoliday(holidays, d) {
    const list = Array.isArray(holidays) ? holidays : [];
    return list.includes(dayKey(d));
  }

  /**
   * @param {string} dayFilter all | weekdays | weekend | weekend_hol | holidays | "0".."6"
   * @param {string[]} holidays YYYY-MM-DD keys
   * @param {Date} d
   */
  function dayMatchesFilter(dayFilter, holidays, d) {
    const dow = d.getDay();
    const hol = isHoliday(holidays, d);
    if (dayFilter === "all") return true;
    if (dayFilter === "weekdays") return dow >= 1 && dow <= 5 && !hol;
    if (dayFilter === "weekend") return dow === 0 || dow === 6;
    if (dayFilter === "weekend_hol") return dow === 0 || dow === 6 || hol;
    if (dayFilter === "holidays") return hol;
    // Individual weekday chips (0–6) also skip marked holidays.
    return dow === Number(dayFilter) && !hol;
  }

  const api = { dayKey, isHoliday, dayMatchesFilter };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.PTTDayFilters = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
