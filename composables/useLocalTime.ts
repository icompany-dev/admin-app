import { useDayjs } from "#imports"
import customParseFormat from "dayjs/plugin/customParseFormat"

const USER_DATE_FORMATS = [
  "D MMM YYYY", // 30 Jun 2025
  "D MMMM YYYY", // 30 June 2025
  "D.M.YYYY", // 30.6.2025, 30.06.2025
  "DD.MM.YYYY", // 30.06.2025
  "D/M/YYYY", // 30/6/2025, 30/06/2025
  "DD/MM/YYYY", // 30/06/2025
  "YYYY-MM-DD", // Standard system date
]

const TIMEZONE_OFFSET_HOURS = 8
let isPluginExtended = false

export function useLocalTime() {
  const dayjs = useDayjs()

  if (!isPluginExtended) {
    dayjs.extend(customParseFormat)
    isPluginExtended = true
  }

  const invalidDateStringPlaceholder = () => {
    return ""
  }

  const applyTimezoneOffset = (instance: ReturnType<typeof dayjs>, useTimezone: boolean | null = null) => {
    if (useTimezone && instance.isValid()) {
      return instance.add(TIMEZONE_OFFSET_HOURS, "hour")
    }
    return instance
  }

  const getNow = (useTimezone: boolean | null = null) => {
    return applyTimezoneOffset(dayjs(), useTimezone)
  }

  const parseInputDate = (date: string, useTimezone: boolean | null = null) => {
    if (!date) {
      return dayjs(invalidDateStringPlaceholder())
    }

    const d = dayjs(date)
    const parsed = d.isValid() ? d : dayjs(date, USER_DATE_FORMATS)

    return applyTimezoneOffset(parsed, useTimezone)
  }

  // --- Current Date & Time ---

  const currentDateFull = (useTimezone: boolean | null = null) => {
    return getNow(useTimezone).format("dddd, D MMMM YYYY")
  }

  const currentDateShort = (useTimezone: boolean | null = null) => {
    return getNow(useTimezone).format("ddd, D MMM YYYY")
  }

  const currentTime = (useTimezone: boolean | null = null) => {
    return getNow(useTimezone).format("h:mm:ss a")
  }

  const currentDataTimeForSignature = (useTimezone: boolean | null = null) => {
    return getNow(useTimezone).format("D MMM YYYY - HH:mm:ss")
  }

  // --- Formatted Date & Time ---

  const formatDayDateFull = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("dddd, D MMMM YYYY")
  }

  const formatDayDateShort = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("ddd, D MMM YYYY")
  }

  const formatDateOnlyFull = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("D MMMM YYYY")
  }

  const formatDateOnlyShort = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("D MMM YYYY")
  }

  const formatDateMonthOnly = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("MMM")
  }

  const formatDateMonthOnlyFull = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("D MMMM")
  }

  const formatDateOnly = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("D")
  }

  const formatDateOnlySystem = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("YYYY-MM-DD")
  }

  const formatDateFullForEmail = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("DD/MM/YYYY HH:mm:ss")
  }

  const formatDateOnlyWithSlash = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("DD/MM/YYYY")
  }

  const formatYearOnly = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("YYYY")
  }

  const formatTimeOnly = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("h:mm a")
  }

  const formatDateTimeShort = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("D MMM YYYY h:mm a")
  }

  const formatDateTimeFull = (date: string, useTimezone: boolean | null = null) => {
    return parseInputDate(date, useTimezone).format("D MMMM YYYY h:mm A")
  }

  // --- Time of Day Checks ---

  const isMorning = (useTimezone: boolean | null = null) => {
    const hour = getNow(useTimezone).hour()
    return hour >= 5 && hour < 12
  }

  const isAfternoon = (useTimezone: boolean | null = null) => {
    const hour = getNow(useTimezone).hour()
    return hour >= 12 && hour < 19
  }

  const isEvening = (useTimezone: boolean | null = null) => {
    const hour = getNow(useTimezone).hour()
    return hour >= 19 || hour < 5
  }

  return {
    USER_DATE_FORMATS,
    currentDateFull,
    currentDateShort,
    currentTime,
    currentDataTimeForSignature,
    formatDayDateFull,
    formatDayDateShort,
    formatDateOnlyFull,
    formatDateOnlyShort,
    formatDateMonthOnly,
    formatDateMonthOnlyFull,
    formatDateOnly,
    formatDateOnlySystem,
    formatDateFullForEmail,
    formatDateOnlyWithSlash,
    formatYearOnly,
    formatTimeOnly,
    formatDateTimeShort,
    formatDateTimeFull,
    isMorning,
    isAfternoon,
    isEvening,
  }
}
