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
import FullCalendar from "@fullcalendar/vue3"

type DatesSetArg = Parameters<NonNullable<CalendarOptions["datesSet"]>>[0]
type EventClickArg = Parameters<NonNullable<CalendarOptions["eventClick"]>>[0]
type EventHoverArg = Parameters<NonNullable<CalendarOptions["eventMouseEnter"]>>[0]

export type PaymentFilter = "all" | "paid" | "unpaid"

export interface AnnualReturnDetail {
  id: string
  companyName: string
  annualReturnDate: string
  lastDateToLodge: string
  paymentStatus: "paid" | "unpaid"
  lodgementStatus: string
  position: {
    top: number
    left: number
    placement: "top" | "bottom"
  }
}

export class CalendarController {
  dayjs = useDayjs()
  time = useLocalTime()
  language = useLanguage()

  activeMonthKey: Ref<string> = ref<string>("")
  startDate: Ref<string> = ref<string>("")
  endDate: Ref<string> = ref<string>("")
  isLoading: Ref<boolean> = ref<boolean>(false)
  selectedPaymentFilter: Ref<PaymentFilter> = ref<PaymentFilter>("paid")

  activeDetail: Ref<AnnualReturnDetail | null> = ref<AnnualReturnDetail | null>(null)
  isPinned: Ref<boolean> = ref<boolean>(false)
  private closeTimer: ReturnType<typeof setTimeout> | null = null

  calendarRef: Ref<InstanceType<typeof FullCalendar> | null> = ref(null)
  searchQuery: Ref<string> = ref<string>("")

  annualReturnCalendar: Ref<AnnualReturnCalendar> = ref<AnnualReturnCalendar>(new AnnualReturnCalendar("", "", []))

  async fetchData(): Promise<void> {
    if (this.isLoading.value) return

    this.isLoading.value = true

    try {
      const repository = useAdminToDoStore()
      const response = await repository.fetchAnnualReturnCalendar(this.filter)

      // let custome = await repository.fetchAnnualReturnCompleteCalendar(this.filter)
      // console.log(custome)

      this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, response)
    } catch (e) {
      console.error("Failed to fetch Annual Return calendar:", e)
    } finally {
      this.isLoading.value = false
    }
  }

  async onDatesSet(dateInfo: DatesSetArg): Promise<void> {
    this.closeDetail()

    const activeMonth = this.dayjs(dateInfo.start).add(15, "days")
    const monthKey = activeMonth.format("YYYY-MM")

    if (monthKey === this.activeMonthKey.value && this.annualReturnCalendar.value.items.length > 0) {
      return
    }

    this.activeMonthKey.value = monthKey
    this.startDate.value = activeMonth.subtract(1, "month").startOf("month").format("YYYY-MM-DD")
    this.endDate.value = activeMonth.add(1, "month").endOf("month").format("YYYY-MM-DD")

    await this.fetchData()
  }

  onPaymentFilterChanged(filter: PaymentFilter): void {
    this.closeDetail()
    this.selectedPaymentFilter.value = filter
  }

  private buildDetailFromEvent(event: EventClickArg["event"], jsEvent: MouseEvent): AnnualReturnDetail {
    const popoverWidth = 280
    const popoverHeight = 195
    const offset = 12

    // Position near cursor, clamped safely inside the browser viewport
    const maxLeft = window.innerWidth - popoverWidth - 16
    const left = Math.max(16, Math.min(jsEvent.clientX + offset, maxLeft))

    const showAbove = jsEvent.clientY + popoverHeight + offset > window.innerHeight
    const top = showAbove ? Math.max(16, jsEvent.clientY - popoverHeight - offset) : jsEvent.clientY + offset

    return {
      id: event.extendedProps.companyId,
      companyName: event.title,
      annualReturnDate: this.dayjs(event.extendedProps.annualReturnDate).format("DD MMM YYYY"),
      lastDateToLodge: this.dayjs(event.extendedProps.lastLodgementDate).format("DD MMM YYYY"),
      paymentStatus: event.extendedProps.paymentStatus,
      lodgementStatus: event.extendedProps.lodgementStatus,
      position: {
        top,
        left,
        placement: showAbove ? "top" : "bottom",
      },
    }
  }

  onEventClicked(info: EventClickArg): void {
    this.clearCloseTimer()
    this.isPinned.value = true
    this.activeDetail.value = this.buildDetailFromEvent(info.event, info.jsEvent)
  }

  onEventMouseEnter(info: EventHoverArg): void {
    if (this.isPinned.value) return

    this.clearCloseTimer()
    this.activeDetail.value = this.buildDetailFromEvent(info.event, info.jsEvent)
  }

  onEventMouseLeave(): void {
    if (this.isPinned.value) return

    this.closeTimer = setTimeout(() => {
      this.activeDetail.value = null
    }, 150)
  }

  onPopoverMouseEnter(): void {
    this.clearCloseTimer()
  }

  onPopoverMouseLeave(): void {
    if (this.isPinned.value) return
    this.activeDetail.value = null
  }

  closeDetail(): void {
    this.clearCloseTimer()
    this.isPinned.value = false
    this.activeDetail.value = null
  }

  private clearCloseTimer(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer)
      this.closeTimer = null
    }
  }

  onSearchChanged(value: string): void {
    this.closeDetail()
    this.searchQuery.value = value
  }

  clearSearch(): void {
    this.closeDetail()
    this.searchQuery.value = ""
  }

  private matchesSearch(companyName: string): boolean {
    const query = this.searchQuery.value.trim().toLowerCase()
    if (!query) return true
    return companyName.toLowerCase().includes(query)
  }

  get filter(): Filter {
    const filter = new Filter()
    filter.startDate = this.startDate.value
    filter.endDate = this.endDate.value
    return filter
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
    eventMouseEnter: this.onEventMouseEnter.bind(this),
    eventMouseLeave: this.onEventMouseLeave.bind(this),
  }))

  get annualReturnEvents(): EventInput[] {
    const events: EventInput[] = []
    const activeFilter = this.selectedPaymentFilter.value

    this.annualReturnCalendar.value.items.forEach((item: AnnualReturnCalendarItem) => {
      const startDate = this.dayjs(item.date).format("YYYY-MM-DD")
      // const actualDeadline = this.dayjs(item.date).add(1, "month") // We just show on the day itself
      const actualDeadline = this.dayjs(item.date).add(0, "day")
      const exclusiveEndDate = actualDeadline.add(1, "day").format("YYYY-MM-DD")
      const formattedDeadline = actualDeadline.add(30, "days").format("YYYY-MM-DD")

      if (activeFilter === "all" || activeFilter === "paid") {
        item.companiesPaid.forEach((c: AnnualReturnCalendarItemCompany) => {
          if (!this.matchesSearch(c.name)) {
            return
          }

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
              annualReturnDate: startDate,
              lastLodgementDate: formattedDeadline,
              paymentStatus: "paid",
              // Uses backend field if available, falls back gracefully until backend adds it
              lodgementStatus: (c as any).lodgementStatus ?? (c as any).status ?? "Pending Lodgement",
            },
          })

          // Add one for the lodgement deadline
          events.push({
            id: `paid-lodgement-due-${c.id}-${formattedDeadline}`,
            groupId: "ar-paid",
            title: `DEADLINE FOR ${c.name}`,
            start: formattedDeadline,
            end: formattedDeadline,
            allDay: true,
            color: "#10b981",
            contrastColor: "#065f46",
            className: "ar-event ar-deadline",
            extendedProps: {
              companyId: c.id,
              annualReturnDate: startDate,
              lastLodgementDate: formattedDeadline,
              paymentStatus: "paid",
              // Uses backend field if available, falls back gracefully until backend adds it
              lodgementStatus: (c as any).lodgementStatus ?? (c as any).status ?? "Pending Lodgement",
            },
          })
        })
      }

      if (activeFilter === "all" || activeFilter === "unpaid") {
        item.companiesUnpaid.forEach((c: AnnualReturnCalendarItemCompany) => {
          if (!this.matchesSearch(c.name)) {
            return
          }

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
              annualReturnDate: startDate,
              lastLodgementDate: formattedDeadline,
              paymentStatus: "unpaid",
              lodgementStatus: (c as any).lodgementStatus ?? (c as any).status ?? "Pending Lodgement",
            },
          })
        })
      }
    })

    return events
  }

  get detailLabels() {
    const isMalay = this.language.isMalay()
    return {
      annualReturnDate: isMalay ? "Tarikh Penyata Tahunan" : "Annual Return Date",
      lastDateToLodge: isMalay ? "Tarikh Akhir Serah Simpan" : "Last Date to Lodge",
      paymentStatus: isMalay ? "Status Bayaran" : "Payment Status",
      lodgementStatus: isMalay ? "Status Serah Simpan" : "Lodgement Status",
      paid: isMalay ? "Bayaran Diterima" : "Payment Received",
      unpaid: isMalay ? "Menunggu Bayaran" : "Pending Payment",
    }
  }

  get matchedCompanies(): Array<{
    id: string
    name: string
    annualReturnDate: string
    paymentStatus: "paid" | "unpaid"
  }> {
    const query = this.searchQuery.value.trim().toLowerCase()
    if (!query) return []

    const results: Array<{
      id: string
      name: string
      annualReturnDate: string
      paymentStatus: "paid" | "unpaid"
    }> = []

    this.annualReturnCalendar.value.items.forEach((item: AnnualReturnCalendarItem) => {
      const startDate = this.dayjs(item.date).format("YYYY-MM-DD")

      item.companiesPaid.forEach((c: AnnualReturnCalendarItemCompany) => {
        if (c.name.toLowerCase().includes(query)) {
          results.push({ id: c.id, name: c.name, annualReturnDate: startDate, paymentStatus: "paid" })
        }
      })

      item.companiesUnpaid.forEach((c: AnnualReturnCalendarItemCompany) => {
        if (c.name.toLowerCase().includes(query)) {
          results.push({ id: c.id, name: c.name, annualReturnDate: startDate, paymentStatus: "unpaid" })
        }
      })
    })

    return results
  }

  jumpToDate(dateStr: string): void {
    const calendarApi = this.calendarRef.value?.getApi()
    if (calendarApi) {
      calendarApi.gotoDate(dateStr)
    }
  }

  // Update paidCount & unpaidCount so pill badges reflect active search matches:
  get paidCount(): number {
    return this.annualReturnCalendar.value.items.reduce(
      (total, item) => total + item.companiesPaid.filter((c) => this.matchesSearch(c.name)).length,
      0
    )
  }

  get unpaidCount(): number {
    return this.annualReturnCalendar.value.items.reduce(
      (total, item) => total + item.companiesUnpaid.filter((c) => this.matchesSearch(c.name)).length,
      0
    )
  }

  get searchPlaceholder(): string {
    return this.language.isMalay() ? "Cari nama syarikat (cth: SDN BHD)..." : "Search company name..."
  }

  get noSearchResultsLabel(): string {
    return this.language.isMalay()
      ? "Tiada syarikat dijumpai untuk bulan ini"
      : "No matching companies found in this period"
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Menyediakan" : "Preparing the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Kalendar Peristiwa" : "Event Calendar"
  }
}
