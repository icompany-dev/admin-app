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
import { CompanyAnnualReturnRequest } from "~/scripts/models/CompanyAnnualReturnRequest"
import { SelectOption } from "~/scripts/types/SelectOption"
import type { CalendarRecordStatus, PaymentFilter } from "~/scripts/types/calendars/CalendarTypes"
import {
  type StatusVisualConfig,
  STATUS_CONFIG,
  type NormalizedCalendarCompany,
  type AnnualReturnDetail,
  type DateContextMenu,
} from "~/scripts/types/calendars/Configs"
import { ObjectUtil } from "~/scripts/utils/Object"
import { MyDataDocument, MyDataDocuments } from "~/scripts/models/MyDataDocuments"
import { StringUtil } from "~/scripts/utils/String"
import { FinancialPeriodCalendar } from "~/scripts/models/FinancialPeriodCalendar"

type DatesSetArg = Parameters<NonNullable<CalendarOptions["datesSet"]>>[0]
type EventClickArg = Parameters<NonNullable<CalendarOptions["eventClick"]>>[0]
type EventHoverArg = Parameters<NonNullable<CalendarOptions["eventMouseEnter"]>>[0]

export class CalendarController {
  dayjs = useDayjs()
  time = useLocalTime()
  language = useLanguage()

  activeMonthKey: Ref<string> = ref<string>("")
  startDate: Ref<string> = ref<string>("")
  endDate: Ref<string> = ref<string>("")
  visibleStartDate: Ref<string> = ref<string>("") // Inclusive FullCalendar grid start (YYYY-MM-DD)
  visibleEndDate: Ref<string> = ref<string>("") // Exclusive FullCalendar grid end (YYYY-MM-DD)
  selectedPaymentFilter: Ref<PaymentFilter> = ref<PaymentFilter>("paid")
  isLoading: Ref<boolean> = ref<boolean>(false)
  isFetchingSSMData: Ref<boolean> = ref<boolean>(false)

  activeDetail: Ref<AnnualReturnDetail | null> = ref<AnnualReturnDetail | null>(null)
  isPinned: Ref<boolean> = ref<boolean>(false)
  private closeTimer: ReturnType<typeof setTimeout> | null = null

  calendarRef: Ref<InstanceType<typeof FullCalendar> | null> = ref(null)
  searchQuery: Ref<string> = ref<string>("")

  annualReturnCalendar: Ref<AnnualReturnCalendar> = ref<AnnualReturnCalendar>(new AnnualReturnCalendar("", "", []))
  financialPeriodCalendar: Ref<FinancialPeriodCalendar> = ref<FinancialPeriodCalendar>(
    new FinancialPeriodCalendar("", "", [])
  )

  isFetchingPaidAnnualReturnRequests: Ref<boolean> = ref<boolean>(false)
  paidAnnualReturnRequests = ref<CompanyAnnualReturnRequest[]>([])

  dateContextMenu: Ref<DateContextMenu | null> = ref<DateContextMenu | null>(null)
  selectedLodgementDate: Ref<string> = ref<string>("")
  isAddLodgementModalOpen: Ref<boolean> = ref<boolean>(false)

  focusedEventKey: Ref<string | null> = ref<string | null>(null)

  myDataRecords: Ref<Record<string, MyDataDocuments | null>> = ref<Record<string, MyDataDocuments | null>>({})

  async fetchData(): Promise<void> {
    if (this.isLoading.value) return

    this.isLoading.value = true

    try {
      // await this.fetchAnnualReturnCalendar()
      await Promise.all([
        this.fetchAnnualReturnCalendar(),
        this.fetchFinancialPeriodCalendar(),
        // this.fetchPaidAnnualReturnRequests(),
      ])
      await this.fetchMydataDocuments()
    } catch (e) {
      console.error("Failed to fetch calendar data:", e)
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchAnnualReturnCalendar(): Promise<void> {
    const repository = useAdminToDoStore()
    const response = await repository.fetchAnnualReturnCompleteCalendar(this.filter)

    this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, response)
  }

  async fetchFinancialPeriodCalendar(): Promise<void> {
    const repository = useAdminToDoStore()
    const response = await repository.fetchFyeCalendar(this.filter)

    this.financialPeriodCalendar.value = new FinancialPeriodCalendar(this.startDate.value, this.endDate.value, response)
  }

  async fetchPaidAnnualReturnRequests(): Promise<void> {
    if (this.paidAnnualReturnRequests.value.length > 0) {
      return
    }

    if (this.isFetchingPaidAnnualReturnRequests.value) return

    this.isFetchingPaidAnnualReturnRequests.value = true
    try {
      const repository = useCompanyAnnualReturnRequestStore()
      const filter = new Filter()
      filter.takeAll = true
      filter.statuses = ["paid"]
      const response = await repository.fetchAll(filter)

      const filtered = response.data
        .map((d: any) => new CompanyAnnualReturnRequest(d))
        .filter((d: CompanyAnnualReturnRequest) => d.status === "paid")

      this.paidAnnualReturnRequests.value = ObjectUtil.sort<CompanyAnnualReturnRequest>(
        filtered as CompanyAnnualReturnRequest[],
        "paidAt",
        "asc"
      )
    } catch (e) {
      this.paidAnnualReturnRequests.value = []
    } finally {
      this.isFetchingPaidAnnualReturnRequests.value = false
    }
  }

  async fetchMydataDocuments(): Promise<void> {
    const uncachedIds = this.companyIdsInMonth.filter((id) => !(id in this.myDataRecords.value))
    if (uncachedIds.length === 0) return

    this.isFetchingSSMData.value = true
    try {
      const repository = useMyDataStore()
      const promises = uncachedIds.map((companyId: string) => {
        const filter = new Filter()
        filter.companyId = companyId
        return repository.fetchAllDocuments(filter).then((myDataDocuments: MyDataDocuments | null) => {
          this.myDataRecords.value[companyId] = myDataDocuments
        })
      })

      await Promise.allSettled(promises)
    } finally {
      this.isFetchingSSMData.value = false
    }
  }

  async onDatesSet(dateInfo: DatesSetArg): Promise<void> {
    this.closeDetail()

    // Exact rendered date cells on the active FullCalendar grid [start, end)
    this.visibleStartDate.value = this.dayjs(dateInfo.start).format("YYYY-MM-DD")
    this.visibleEndDate.value = this.dayjs(dateInfo.end).format("YYYY-MM-DD")

    const activeMonth = this.dayjs(dateInfo.start).add(15, "days")
    const monthKey = activeMonth.format("YYYY-MM")

    if (monthKey === this.activeMonthKey.value && this.annualReturnCalendar.value.items.length > 0) {
      return
    }

    this.activeMonthKey.value = monthKey
    this.startDate.value = activeMonth.subtract(14, "days").startOf("day").format("YYYY-MM-DD")
    this.endDate.value = activeMonth.add(14, "days").endOf("day").format("YYYY-MM-DD")

    await this.fetchData()
  }

  onPaymentFilterChanged(filter: PaymentFilter): void {
    this.closeDetail()
    this.selectedPaymentFilter.value = filter
  }

  private parseDocumentDate(rawDate: string): ReturnType<typeof this.dayjs> | null {
    if (!rawDate) return null
    const cleaned = rawDate.trim()

    // Explicit "13 December 2026" or "28 Dec 2025" parser (works without dayjs customParseFormat plugin)
    const monthMap: Record<string, string> = {
      jan: "01",
      january: "01",
      feb: "02",
      february: "02",
      mar: "03",
      march: "03",
      apr: "04",
      april: "04",
      may: "05",
      jun: "06",
      june: "06",
      jul: "07",
      july: "07",
      aug: "08",
      august: "08",
      sep: "09",
      sept: "09",
      september: "09",
      oct: "10",
      october: "10",
      nov: "11",
      november: "11",
      dec: "12",
      december: "12",
    }

    const textMatch = cleaned.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/)
    if (textMatch) {
      const day = textMatch[1].padStart(2, "0")
      const month = monthMap[textMatch[2].toLowerCase()]
      const year = textMatch[3]
      if (month) {
        const parsed = this.dayjs(`${year}-${month}-${day}`)
        return parsed.isValid() ? parsed : null
      }
    }

    const fallback = this.dayjs(cleaned)
    return fallback.isValid() ? fallback : null
  }

  private findMyDataAnnualReturnDoc(
    companyId: string,
    annualReturnDate: string,
    lastLodgementDate: string
  ): MyDataDocument | undefined {
    const record = this.myDataRecords.value[companyId] ?? null
    if (!record) return undefined

    const cycleStart = this.dayjs(annualReturnDate).startOf("day")
    // Allow up to 60 days past deadline for late SSM lodgements, never before the AR anniversary
    const cycleMaxEnd = this.dayjs(lastLodgementDate).add(60, "days").endOf("day")

    return record.documents.find((d: MyDataDocument) => {
      const parsedDocDate = this.parseDocumentDate(d.documentDate)
      if (!parsedDocDate) return false

      const isAnnualReturnDoc =
        StringUtil.contains(d.formType, "AR") ||
        StringUtil.contains(d.formType, "559") ||
        StringUtil.contains(d.formDescription, "annual return")

      if (!isAnnualReturnDoc) return false

      const docTime = parsedDocDate.startOf("day").valueOf()
      return docTime >= cycleStart.valueOf() && docTime <= cycleMaxEnd.valueOf()
    })
  }

  private findPaidAnnualReturnRequest(
    companyId: string,
    annualReturnDate: string
  ): CompanyAnnualReturnRequest | undefined {
    const targetYear = this.dayjs(annualReturnDate).year().toString()

    const item =
      this.paidAnnualReturnRequests.value.find((req: any) => {
        const reqCompanyId = (req as any).companyId ?? req.company?.id
        return reqCompanyId === companyId && req.year === targetYear
      }) ??
      this.paidAnnualReturnRequests.value.find((req: any) => {
        const reqCompanyId = (req as any).companyId ?? req.company?.id
        return reqCompanyId === companyId
      })

    if (!item) {
      return undefined
    }

    return item instanceof CompanyAnnualReturnRequest ? item : new CompanyAnnualReturnRequest(item)
  }

  private resolveCompanyStatus(
    company: AnnualReturnCalendarItemCompany,
    bucket: "paid" | "unpaid",
    matchedMyDataDoc?: MyDataDocument
  ): CalendarRecordStatus {
    // Lodgement status takes precedence regardless of payment bucket
    if (matchedMyDataDoc) {
      return "lodged"
    }

    const rawStatus = (company.status ?? "").trim().toLowerCase()
    // if (rawStatus === "lodged") return "lodged"
    if (rawStatus === "unpaid" || bucket === "unpaid") return "unpaid"
    return "paid"
  }

  private formatLodgementStatusLabel(status: CalendarRecordStatus): string {
    const isMalay = this.language.isMalay()
    switch (status) {
      case "lodged":
        return isMalay ? "Telah Diserah Simpan" : "Lodged"
      case "paid":
        return isMalay ? "Menunggu Serah Simpan" : "Pending Lodgement"
      case "unpaid":
        return isMalay ? "Menunggu Bayaran" : "Pending Payment"
    }
  }

  private formatPaymentStatusLabel(bucket: "paid" | "unpaid", paidAt: string | null): string {
    const isMalay = this.language.isMalay()

    if (bucket !== "paid") {
      return isMalay ? "Menunggu Bayaran" : "Pending Payment"
    }

    if (paidAt && this.dayjs(paidAt).isValid()) {
      const formattedPaidAt = this.dayjs(paidAt).format("DD MMM YYYY")
      return isMalay ? `Bayaran Diterima pada ${formattedPaidAt}` : `Payment Received at ${formattedPaidAt}`
    }

    return isMalay ? "Bayaran Diterima" : "Payment Received"
  }

  private normalizedRecords = computed<NormalizedCalendarCompany[]>(() => {
    const records: NormalizedCalendarCompany[] = []

    this.annualReturnCalendar.value.items.forEach((item: AnnualReturnCalendarItem) => {
      const defaultStart = this.dayjs(item.date).format("YYYY-MM-DD")
      const defaultDeadline = this.dayjs(item.date).add(30, "days").format("YYYY-MM-DD")

      const pushCompany = (c: AnnualReturnCalendarItemCompany, bucket: "paid" | "unpaid") => {
        const annualReturnDate = c.lodgementDate ? this.dayjs(c.lodgementDate).format("YYYY-MM-DD") : defaultStart
        const lastLodgementDate = c.lodgementDeadline
          ? this.dayjs(c.lodgementDeadline).format("YYYY-MM-DD")
          : defaultDeadline

        const matchedMyDataDoc = this.findMyDataAnnualReturnDoc(c.id, annualReturnDate, lastLodgementDate)
        const status = this.resolveCompanyStatus(c, bucket, matchedMyDataDoc)
        const parsedLodgedDate = matchedMyDataDoc ? this.parseDocumentDate(matchedMyDataDoc.documentDate) : null
        const lodgedOn = c.lodgedOn || (parsedLodgedDate ? parsedLodgedDate.format("YYYY-MM-DD") : null)

        const paidAt = c.paymentReceivedAt
        // const paidRequest = bucket === "paid" ? this.findPaidAnnualReturnRequest(c.id, annualReturnDate) : undefined
        // const paidAt = (paidRequest as any)?.paidAt ?? null

        records.push({
          company: c,
          bucket,
          status,
          annualReturnDate,
          lastLodgementDate,
          lodgedOn,
          paidAt,
        })
      }

      item.companiesPaid.forEach((c) => pushCompany(c, "paid"))
      item.companiesUnpaid.forEach((c) => pushCompany(c, "unpaid"))
    })

    return records
  })

  private get activeMonthRange(): { start: string; endExclusive: string } {
    if (!this.activeMonthKey.value) {
      return { start: "", endExclusive: "" }
    }
    const start = this.dayjs(`${this.activeMonthKey.value}-01`).startOf("month")
    const endExclusive = start.add(1, "month")
    return {
      start: start.format("YYYY-MM-DD"),
      endExclusive: endExclusive.format("YYYY-MM-DD"),
    }
  }

  private isDateInActiveMonth(dateStr: string): boolean {
    const { start, endExclusive } = this.activeMonthRange
    if (!start || !endExclusive) return true
    return dateStr >= start && dateStr < endExclusive
  }

  private isSpanInActiveMonth(startStr: string, endStrInclusive: string): boolean {
    const { start, endExclusive } = this.activeMonthRange
    if (!start || !endExclusive) return true
    return startStr < endExclusive && endStrInclusive >= start
  }

  private buildEventsForStatus(filter: PaymentFilter): EventInput[] {
    const events: EventInput[] = []
    const focusedKey = this.focusedEventKey.value

    this.normalizedRecords.value.forEach(
      ({ company: c, bucket, status, annualReturnDate, lastLodgementDate, lodgedOn, paidAt }) => {
        if (filter !== "all" && filter !== status) return
        if (!this.matchesSearch(c.name)) return

        const cfg = STATUS_CONFIG[status]
        const key = `${status}-${c.id}-${annualReturnDate}`
        const isFocused = focusedKey === key

        const sharedExtendedProps = {
          companyId: c.id,
          companyName: c.name,
          annualReturnDate,
          lastLodgementDate,
          lodgedOn,
          paidAt,
          paymentStatus: bucket,
          paymentLabel: this.formatPaymentStatusLabel(bucket, paidAt),
          lodgementStatus: this.formatLodgementStatusLabel(status),
        }

        if (isFocused) {
          if (this.isSpanInActiveMonth(annualReturnDate, lastLodgementDate)) {
            events.push({
              id: key,
              groupId: cfg.groupId,
              title: `${c.name} SDN BHD (${this.dayjs(annualReturnDate).format("DD MMM")} – ${this.dayjs(lastLodgementDate).format("DD MMM YYYY")})`,
              start: annualReturnDate,
              end: this.dayjs(lastLodgementDate).add(1, "day").format("YYYY-MM-DD"),
              allDay: true,
              color: cfg.color,
              contrastColor: cfg.contrastColor,
              className: `ar-event ${cfg.className} is-focused-span`,
              extendedProps: sharedExtendedProps,
            })
          }
          return
        }

        if (this.isDateInActiveMonth(annualReturnDate)) {
          events.push({
            id: key,
            groupId: cfg.groupId,
            title: `${c.name} SDN BHD`,
            start: annualReturnDate,
            end: this.dayjs(annualReturnDate).add(1, "day").format("YYYY-MM-DD"),
            allDay: true,
            color: cfg.color,
            contrastColor: cfg.contrastColor,
            className: `ar-event ${cfg.className}`,
            extendedProps: sharedExtendedProps,
          })
        }

        if (cfg.showDeadlineMarker && this.isDateInActiveMonth(lastLodgementDate)) {
          events.push({
            id: `${status}-lodgement-due-${c.id}-${lastLodgementDate}`,
            groupId: cfg.groupId,
            title: `${cfg.deadlinePrefix} ${c.name} SDN BHD`,
            start: lastLodgementDate,
            allDay: true,
            color: cfg.color,
            contrastColor: cfg.contrastColor,
            className: `ar-event ${cfg.className} ar-deadline`,
            extendedProps: sharedExtendedProps,
          })
        }
      }
    )

    return events
  }

  private buildDetailFromEvent(event: EventClickArg["event"], jsEvent: MouseEvent): AnnualReturnDetail {
    const popoverWidth = 300
    const popoverHeight = 210
    const offset = 12

    const maxLeft = window.innerWidth - popoverWidth - 16
    const left = Math.max(16, Math.min(jsEvent.clientX + offset, maxLeft))

    const showAbove = jsEvent.clientY + popoverHeight + offset > window.innerHeight
    const top = showAbove ? Math.max(16, jsEvent.clientY - popoverHeight - offset) : jsEvent.clientY + offset

    const rawLodgedOn = event.extendedProps.lodgedOn
    const rawPaidAt = event.extendedProps.paidAt

    return {
      id: event.extendedProps.companyId,
      companyName: event.extendedProps.companyName,
      annualReturnDate: this.dayjs(event.extendedProps.annualReturnDate).format("D MMM YYYY"),
      lastDateToLodge: this.dayjs(event.extendedProps.lastLodgementDate).format("D MMM YYYY"),
      lodgedOn: rawLodgedOn ? this.time.formatDateOnlyShort(rawLodgedOn) : null,
      paidAt: rawPaidAt ? this.time.formatDateTimeShort(rawPaidAt) : null,
      paymentStatus: event.extendedProps.paymentStatus,
      paymentLabel: event.extendedProps.paymentLabel,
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
    this.focusedEventKey.value = this.focusedEventKey.value === eventKey ? null : eventKey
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

  get lodgedCount(): number {
    return this.buildEventsForStatus("lodged").length
  }

  get paidCount(): number {
    return this.buildEventsForStatus("paid").length
  }

  get unpaidCount(): number {
    return this.buildEventsForStatus("unpaid").length
  }

  get totalCount(): number {
    return this.lodgedCount + this.paidCount + this.unpaidCount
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
        key: "lodged",
        label: isMalay ? "Telah Diserah Simpan" : "Lodged",
        count: this.lodgedCount,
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
    showNonCurrentDates: false,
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
    return this.buildEventsForStatus(this.selectedPaymentFilter.value)
  }

  get detailLabels() {
    const isMalay = this.language.isMalay()
    return {
      annualReturnDate: isMalay ? "Tarikh Penyata Tahunan" : "Annual Return Date",
      lastDateToLodge: isMalay ? "Tarikh Akhir Serah Simpan" : "Last Date to Lodge",
      lodgedOn: isMalay ? "Tarikh Diserah Simpan" : "Lodged On",
      paymentStatus: isMalay ? "Status Bayaran" : "Payment Status",
      lodgementStatus: isMalay ? "Status Serah Simpan" : "Lodgement Status",
      lodged: isMalay ? "Telah Diserah Simpan" : "Lodged",
      paid: isMalay ? "Bayaran Diterima" : "Payment Received",
      unpaid: isMalay ? "Menunggu Bayaran" : "Pending Payment",
    }
  }

  get matchedCompanies(): Array<{
    id: string
    name: string
    annualReturnDate: string
    paymentStatus: CalendarRecordStatus
  }> {
    const query = this.searchQuery.value.trim().toLowerCase()
    if (!query) return []

    return this.normalizedRecords.value
      .filter((r) => {
        if (!r.company.name.toLowerCase().includes(query)) return false
        const hasVisibleAnniversary = this.isDateInActiveMonth(r.annualReturnDate)
        const hasVisibleDeadline =
          STATUS_CONFIG[r.status].showDeadlineMarker && this.isDateInActiveMonth(r.lastLodgementDate)
        return hasVisibleAnniversary || hasVisibleDeadline
      })
      .map((r) => ({
        id: r.company.id,
        name: r.company.name,
        annualReturnDate: r.annualReturnDate,
        paymentStatus: r.status,
      }))
  }

  jumpToDate(dateStr: string): void {
    const calendarApi = this.calendarRef.value?.getApi()
    if (calendarApi) {
      calendarApi.gotoDate(dateStr)
    }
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
    if (!this.isFetchingPaidAnnualReturnRequests.value && !this.isFetchingSSMData.value) {
      return this.language.isMalay() ? "Sedang Menyediakan" : "Preparing the"
    }

    if (this.isFetchingSSMData.value) {
      return this.language.isMalay() ? "Sedang Menyemak" : "Cross-Checking with"
    }

    return this.language.isMalay() ? "Sedang Menyediakan" : "Preparing the"
  }

  get loaderSublabel(): string {
    if (!this.isFetchingPaidAnnualReturnRequests.value && !this.isFetchingSSMData.value) {
      return this.language.isMalay() ? "Kalendar" : "Calendar"
    }

    if (this.isFetchingSSMData.value) {
      return this.language.isMalay() ? "dengan Sistem Pengantara SSM" : "SSM Middleware System"
    }

    return this.language.isMalay() ? "Kalendar" : "Calendar"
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

    const currentYear = this.dayjs().year().toString()

    return this.paidAnnualReturnRequests.value
      .filter((d: any) => d.year === currentYear)
      .map((d: any) => {
        const application = new CompanyAnnualReturnRequest(d)
        const companyName = application.company?.getFullName() ?? "Company Name"
        return new SelectOption(application.id, application.id, companyName)
      })
  }

  get companyIdsInMonth(): string[] {
    const ids = this.annualReturnCalendar.value.items.flatMap((arci: AnnualReturnCalendarItem) => [
      ...arci.companiesPaid.map((c: AnnualReturnCalendarItemCompany) => c.id),
      ...arci.companiesUnpaid.map((c: AnnualReturnCalendarItemCompany) => c.id),
    ])

    return [...new Set(ids)]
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
    this.isAddLodgementModalOpen.value = true
  }

  get contextMenuLabels() {
    const isMalay = this.language.isMalay()
    return {
      addLodgement: isMalay ? "Tambah Serah Simpan SSM" : "Add Lodgement to SSM",
    }
  }
}
