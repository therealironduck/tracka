import { computed, readonly, ref } from "vue";

const CHECK_INTERVAL = 60 * 1000;

/** The local calendar day as `YYYY-MM-DD`, moved by a number of days. */
function toDay(date: Date, offset = 0) {
  const moved = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
  const month = String(moved.getMonth() + 1).padStart(2, "0");
  return `${moved.getFullYear()}-${month}-${String(moved.getDate()).padStart(2, "0")}`;
}

function parse(value: string) {
  // The time makes it local. A date alone would be read as UTC.
  return new Date(`${value}T00:00:00`);
}

// Outside the composable, so that all components share the same state.
const today = ref(toDay(new Date()));
const day = ref(today.value);

/** Follows the current date, unless another day is selected. */
function updateToday() {
  const newToday = toDay(new Date());
  if (day.value === today.value) day.value = newToday;
  today.value = newToday;
}

// The interval is for pages that stay open over midnight. An installed app is often just resumed,
// and shouldn't show the old day until the next interval.
setInterval(updateToday, CHECK_INTERVAL);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") updateToday();
});

const dateFormat = new Intl.DateTimeFormat("en", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const date = computed(() => dateFormat.format(parse(day.value)));

const label = computed(() => {
  const now = parse(today.value);
  if (day.value === today.value) return "Today";
  if (day.value === toDay(now, -1)) return "Yesterday";
  if (day.value === toDay(now, 1)) return "Tomorrow";
  return date.value;
});

function moveDay(offset: number) {
  day.value = toDay(parse(day.value), offset);
}

function goToToday() {
  day.value = today.value;
}

export function useDay() {
  return { day: readonly(day), today: readonly(today), date, label, moveDay, goToToday };
}
