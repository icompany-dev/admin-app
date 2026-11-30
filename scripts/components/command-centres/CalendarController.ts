// ~/scripts/components/command-centres/CalendarController.ts
import { Filter } from "~/scripts/library/Filter"
import type { CalendarOptions, EventInput } from "@fullcalendar/vue3"
import dayGridPlugin from "@fullcalendar/vue3/daygrid"
import classicTheme from "@fullcalendar/vue3/themes/classic"
import {
  AnnualReturnCalendar,
  AnnualReturnCalendarItem,
  AnnualReturnCalendarItemCompany,
} from "~/scripts/models/AnnualReturnCalendar"

type DatesSetArg = Parameters<NonNullable<CalendarOptions["datesSet"]>>[0]
type EventClickArg = Parameters<NonNullable<CalendarOptions["eventClick"]>>[0]
export type PaymentFilter = "all" | "paid" | "unpaid"

export class CalendarController {
  emitEvents: any | null = null

  dayjs = useDayjs()
  time = useLocalTime()
  language = useLanguage()

  activeMonthKey: Ref<string> = ref<string>("")
  startDate: Ref<string> = ref<string>("")
  endDate: Ref<string> = ref<string>("")
  isLoading: Ref<boolean> = ref<boolean>(false)
  selectedPaymentFilter: Ref<PaymentFilter> = ref<PaymentFilter>("all")

  annualReturnCalendar: Ref<AnnualReturnCalendar> = ref<AnnualReturnCalendar>(new AnnualReturnCalendar("", "", []))

  constructor(emitEvents: any) {
    this.emitEvents = emitEvents
  }

  async fetchData(): Promise<void> {
    if (this.isLoading.value) return

    this.isLoading.value = true

    try {
      const repository = useAdminToDoStore()
      const response = await repository.fetchAnnualReturnCalendar(this.filter)

      this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, response)
    } catch (e) {
      console.error("Failed to fetch Annual Return calendar:", e)
    } finally {
      this.isLoading.value = false
    }
  }

  async onDatesSet(dateInfo: DatesSetArg): Promise<void> {
    const activeMonth = this.dayjs(dateInfo.start).add(15, "days")
    const monthKey = activeMonth.format("YYYY-MM")

    if (monthKey === this.activeMonthKey.value && this.annualReturnCalendar.value.items.length > 0) {
      return
    }

    this.activeMonthKey.value = monthKey
    this.startDate.value = activeMonth.subtract(1, "month").startOf("month").format("YYYY-MM-DD")
    this.endDate.value = activeMonth.endOf("month").format("YYYY-MM-DD")

    await this.fetchData()
  }

  onPaymentFilterChanged(filter: PaymentFilter): void {
    this.selectedPaymentFilter.value = filter
  }

  onEventClicked(info: EventClickArg): void {
    this.emitEvents?.("eventClick", {
      id: info.event.extendedProps.companyId,
      companyName: info.event.title,
      startDate: info.event.startStr,
      lastLodgementDate: info.event.extendedProps.lastLodgementDate,
      paymentStatus: info.event.extendedProps.paymentStatus,
    })
  }

  get filter(): Filter {
    const filter = new Filter()
    filter.startDate = this.startDate.value
    filter.endDate = this.endDate.value
    return filter
  }

  get paidCount(): number {
    return this.annualReturnCalendar.value.items.reduce((total, item) => total + item.companiesPaid.length, 0)
  }

  get unpaidCount(): number {
    return this.annualReturnCalendar.value.items.reduce((total, item) => total + item.companiesUnpaid.length, 0)
  }

  get totalCount(): number {
    return this.paidCount + this.unpaidCount
  }

  get paymentFilterOptions(): Array<{ key: PaymentFilter; label: string; count: number }> {
    const isMalay = this.language.isMalay()
    return [
      {
        key: "all",
        label: isMalay ? "Semua" : "All",
        count: this.totalCount,
      },
      {
        key: "paid",
        label: isMalay ? "Bayaran Diterima" : "Payment Received",
        count: this.paidCount,
      },
      {
        key: "unpaid",
        label: isMalay ? "Menunggu Bayaran" : "Pending Payment",
        count: this.unpaidCount,
      },
    ]
  }

  calendarOptions = computed<CalendarOptions>(() => ({
    plugins: [dayGridPlugin, classicTheme],
    initialView: "dayGridMonth",
    headerToolbar: {
      left: "prev,next today",
      center: "title",
      right: "dayGridMonth",
    },
    editable: false,
    selectable: false,
    eventDisplay: "block",
    events: this.annualReturnEvents,
    datesSet: this.onDatesSet.bind(this),
    eventClick: this.onEventClicked.bind(this),
  }))

  get annualReturnEvents(): EventInput[] {
    const events: EventInput[] = []
    const activeFilter = this.selectedPaymentFilter.value

    this.annualReturnCalendar.value.items.forEach((item: AnnualReturnCalendarItem) => {
      const startDate = this.dayjs(item.date).format("YYYY-MM-DD")
      const actualDeadline = this.dayjs(item.date).add(1, "month")
      const exclusiveEndDate = actualDeadline.add(1, "day").format("YYYY-MM-DD")
      const formattedDeadline = actualDeadline.format("YYYY-MM-DD")

      if (activeFilter === "all" || activeFilter === "paid") {
        item.companiesPaid.forEach((c: AnnualReturnCalendarItemCompany) => {
          events.push({
            id: `paid-${c.id}-${startDate}`,
            groupId: "ar-paid",
            title: c.name,
            start: startDate,
            end: exclusiveEndDate,
            allDay: true,
            color: "#10b981",
            contrastColor: "#065f46",
            className: "ar-event ar-paid",
            extendedProps: {
              companyId: c.id,
              paymentStatus: "paid",
              lastLodgementDate: formattedDeadline,
            },
          })
        })
      }

      if (activeFilter === "all" || activeFilter === "unpaid") {
        item.companiesUnpaid.forEach((c: AnnualReturnCalendarItemCompany) => {
          events.push({
            id: `unpaid-${c.id}-${startDate}`,
            groupId: "ar-unpaid",
            title: c.name,
            start: startDate,
            end: exclusiveEndDate,
            allDay: true,
            color: "#f59e0b",
            contrastColor: "#92400e",
            className: "ar-event ar-unpaid",
            extendedProps: {
              companyId: c.id,
              paymentStatus: "unpaid",
              lastLodgementDate: formattedDeadline,
            },
          })
        })
      }
    })

    return events
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Menyediakan" : "Preparing the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Kalendar Peristiwa" : "Event Calendar"
  }
}
