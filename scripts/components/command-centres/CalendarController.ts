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
import type { Form } from "~/scripts/models/Form"
import { CompanyAnnualReturnRequest } from "~/scripts/models/CompanyAnnualReturnRequest"
import { SelectOption } from "~/scripts/types/SelectOption"
import { ObjectUtil } from "~/scripts/utils/Object"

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

export interface DateContextMenu {
  date: string // YYYY-MM-DD
  formattedDate: string // DD MMM YYYY
  position: {
    top: number
    left: number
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

  isFetchingPaidAnnualReturnRequests: Ref<boolean> = ref<boolean>(false)
  paidAnnualReturnRequests = ref<CompanyAnnualReturnRequest[]>([])

  dateContextMenu: Ref<DateContextMenu | null> = ref<DateContextMenu | null>(null)
  selectedLodgementDate: Ref<string> = ref<string>("")
  isAddLodgementModalOpen: Ref<boolean> = ref<boolean>(false)

  focusedEventKey: Ref<string | null> = ref<string | null>(null)

  async fetchData(): Promise<void> {
    if (this.isLoading.value) return

    this.isLoading.value = true

    try {
      const repository = useAdminToDoStore()
      // const response = await repository.fetchAnnualReturnCalendar(this.filter)

      const response = await repository.fetchAnnualReturnCompleteCalendar(this.filter)
      // console.log("response", response)

      this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, response)

      this.fetchPaidAnnualReturnRequests()
    } catch (e) {
      console.error("Failed to fetch Annual Return calendar:", e)
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchPaidAnnualReturnRequests(): Promise<void> {
    if (this.isFetchingPaidAnnualReturnRequests.value) {
      return
    }

    this.isFetchingPaidAnnualReturnRequests.value = false
    try {
      let repository = useCompanyAnnualReturnRequestStore()
      let filter = new Filter()
      filter.statuses = ["paid"] // get the paid ones only to mark the submission
      let response = await repository.fetchAll(filter)

      let year = this.dayjs().year()

      this.paidAnnualReturnRequests.value = response.data
        .map((d: any) => {
          return new CompanyAnnualReturnRequest(d)
        })
        .filter((d: CompanyAnnualReturnRequest) => {
          return d.year === year.toString() && d.status === "paid"
        })
      this.paidAnnualReturnRequests.value = ObjectUtil.sort<CompanyAnnualReturnRequest>(
        this.paidAnnualReturnRequests.value as CompanyAnnualReturnRequest[],
        "paidAt",
        "asc"
      )
    } catch (e) {
      this.paidAnnualReturnRequests.value = []
    } finally {
      this.isFetchingPaidAnnualReturnRequests.value = false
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
      companyName: event.extendedProps.companyName,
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
    this.closeDateContextMenu()

    const eventKey = `${info.event.extendedProps.paymentStatus}-${info.event.extendedProps.companyId}-${info.event.extendedProps.annualReturnDate}`

    // Clicking the already-expanded event collapses it back; clicking a new one expands its full span
    this.focusedEventKey.value = this.focusedEventKey.value === eventKey ? null : eventKey

    // this.isPinned.value = true
    // this.activeDetail.value = this.buildDetailFromEvent(info.event, info.jsEvent)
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
    this.focusedEventKey.value = null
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

  onEscapeKeyClicked(): void {
    this.closeDetail()
    this.closeDateContextMenu()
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
    // dayCellDidMount: (arg) => {
    //   arg.el.addEventListener("contextmenu", (e: MouseEvent) => {
    //     this.onDayCellContextMenu(arg.date, e)
    //   })
    // },
    datesSet: this.onDatesSet.bind(this),
    eventClick: this.onEventClicked.bind(this),
    eventMouseEnter: this.onEventMouseEnter.bind(this),
    eventMouseLeave: this.onEventMouseLeave.bind(this),
  }))

  get annualReturnEvents(): EventInput[] {
    const events: EventInput[] = []
    const activeFilter = this.selectedPaymentFilter.value
    const focusedKey = this.focusedEventKey.value

    this.annualReturnCalendar.value.items.forEach((item: AnnualReturnCalendarItem) => {
      const startDate = this.dayjs(item.date).format("YYYY-MM-DD")
      const formattedDeadline = this.dayjs(item.date).add(30, "days").format("YYYY-MM-DD")

      if (activeFilter === "all" || activeFilter === "paid") {
        item.companiesPaid.forEach((c: AnnualReturnCalendarItemCompany) => {
          if (!this.matchesSearch(c.name)) return

          const key = `paid-${c.id}-${startDate}`
          const isFocused = focusedKey === key

          // When clicked/focused, span the full start-to-end window; otherwise show single-day marker
          const endDate = isFocused
            ? this.dayjs(formattedDeadline).add(1, "day").format("YYYY-MM-DD")
            : this.dayjs(startDate).add(1, "day").format("YYYY-MM-DD")

          events.push({
            id: key,
            groupId: "ar-paid",
            title: isFocused
              ? `${c.name} (${this.dayjs(startDate).format("DD MMM")} – ${this.dayjs(formattedDeadline).format("DD MMM YYYY")})`
              : c.name,
            start: startDate,
            end: endDate,
            allDay: true,
            color: "#10b981",
            contrastColor: "#065f46",
            className: isFocused ? "ar-event ar-paid is-focused-span" : "ar-event ar-paid",
            extendedProps: {
              companyId: c.id,
              companyName: c.name,
              annualReturnDate: startDate,
              lastLodgementDate: formattedDeadline,
              paymentStatus: "paid",
              lodgementStatus: (c as any).lodgementStatus ?? (c as any).status ?? "Pending Lodgement",
            },
          })

          // Hide the separate deadline marker when the full span is already stretched across the calendar
          if (!isFocused) {
            events.push({
              id: `paid-lodgement-due-${c.id}-${formattedDeadline}`,
              groupId: "ar-paid",
              title: `DEADLINE FOR ${c.name}`,
              start: formattedDeadline,
              allDay: true,
              color: "#10b981",
              contrastColor: "#065f46",
              className: "ar-event ar-deadline",
              extendedProps: {
                companyId: c.id,
                companyName: c.name,
                annualReturnDate: startDate,
                lastLodgementDate: formattedDeadline,
                paymentStatus: "paid",
                lodgementStatus: (c as any).lodgementStatus ?? (c as any).status ?? "Pending Lodgement",
              },
            })
          }
        })
      }

      if (activeFilter === "all" || activeFilter === "unpaid") {
        item.companiesUnpaid.forEach((c: AnnualReturnCalendarItemCompany) => {
          if (!this.matchesSearch(c.name)) return

          const key = `unpaid-${c.id}-${startDate}`
          const isFocused = focusedKey === key

          const endDate = isFocused
            ? this.dayjs(formattedDeadline).add(1, "day").format("YYYY-MM-DD")
            : this.dayjs(startDate).add(1, "day").format("YYYY-MM-DD")

          events.push({
            id: key,
            groupId: "ar-unpaid",
            title: isFocused
              ? `${c.name} (${this.dayjs(startDate).format("DD MMM")} – ${this.dayjs(formattedDeadline).format("DD MMM YYYY")})`
              : c.name,
            start: startDate,
            end: endDate,
            allDay: true,
            color: "#f59e0b",
            contrastColor: "#92400e",
            className: isFocused ? "ar-event ar-unpaid is-focused-span" : "ar-event ar-unpaid",
            extendedProps: {
              companyId: c.id,
              companyName: c.name,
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

  get annualReturnsToMarkSubmittedOptions(): SelectOption[] {
    if (this.isFetchingPaidAnnualReturnRequests.value) {
      return [
        new SelectOption(
          "",
          "",
          this.language.isMalay() ? "Sedang Memaut Permohonan" : "Retrieving the Applications",
          true
        ),
      ]
    }

    return this.paidAnnualReturnRequests.value.map((d: any) => {
      let application = new CompanyAnnualReturnRequest(d)

      let companyName = application.company?.getFullName() ?? "Company Name"

      return new SelectOption(application.id, application.id, companyName)
    })
  }

  // Date cell clicked functions
  private onDayCellContextMenu(date: Date, jsEvent: MouseEvent): void {
    jsEvent.preventDefault()
    this.closeDetail()

    const menuWidth = 220
    const menuHeight = 84
    const maxLeft = window.innerWidth - menuWidth - 16
    const maxTop = window.innerHeight - menuHeight - 16

    const dateStr = this.dayjs(date).format("YYYY-MM-DD")

    this.dateContextMenu.value = {
      date: dateStr,
      formattedDate: this.dayjs(date).format("DD MMM YYYY"),
      position: {
        top: Math.max(16, Math.min(jsEvent.clientY, maxTop)),
        left: Math.max(16, Math.min(jsEvent.clientX, maxLeft)),
      },
    }
  }

  closeDateContextMenu(): void {
    this.dateContextMenu.value = null
  }

  onAddLodgementClicked(): void {
    if (!this.dateContextMenu.value) return

    this.selectedLodgementDate.value = this.dateContextMenu.value.date
    this.closeDateContextMenu()

    // Ready for the subsequent step (opening the Add SSM Lodgement modal/form)
    this.isAddLodgementModalOpen.value = true
  }

  get contextMenuLabels() {
    const isMalay = this.language.isMalay()
    return {
      addLodgement: isMalay ? "Tambah Serah Simpan SSM" : "Add Lodgement to SSM",
    }
  }
}
