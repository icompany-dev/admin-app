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
import type {
  BOFilter,
  BOStatus,
  CalendarMode,
  CalendarRecordStatus,
  FinancialPeriodEventType,
  FinancialPeriodFilter,
  FyeDateClassification,
  PaymentFilter,
} from "~/scripts/types/calendars/CalendarTypes"
import {
  STATUS_CONFIG,
  FINANCIAL_PERIOD_CONFIG,
  BO_CONFIG,
  type NormalizedCalendarCompany,
  type AnnualReturnDetail,
  type FinancialPeriodDetail,
  type NormalizedFinancialPeriodEvent,
  type NormalizedBORecord,
  type BODetail,
  type DateContextMenu,
} from "~/scripts/types/calendars/Configs"
import { ObjectUtil } from "~/scripts/utils/Object"
import { MyDataDocument, MyDataDocuments } from "~/scripts/models/MyDataDocuments"
import { StringUtil } from "~/scripts/utils/String"
import {
  FinancialPeriodCalendar,
  FinancialPeriodCalendarItem,
  FinancialPeriodCalendarItemCompany,
} from "~/scripts/models/FinancialPeriodCalendar"
import type { CompanyAuditExtensionOfTime } from "~/scripts/models/CompanyAuditExtensionOfTime"
import { BOCalendar, BOCalendarItem, BOCalendarItemCompany } from "~/scripts/models/BOCalendar"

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

  calendarMode: Ref<CalendarMode> = ref<CalendarMode>("annual_return")
  selectedPaymentFilter: Ref<PaymentFilter> = ref<PaymentFilter>("paid")
  selectedFinancialPeriodFilter: Ref<FinancialPeriodFilter> = ref<FinancialPeriodFilter>("paid")
  selectedBOFilter: Ref<BOFilter> = ref<BOFilter>("all")

  isLoading: Ref<boolean> = ref<boolean>(false)
  isFetchingSSMData: Ref<boolean> = ref<boolean>(false)

  activeDetail: Ref<AnnualReturnDetail | null> = ref<AnnualReturnDetail | null>(null)
  activeFinancialPeriodDetail: Ref<FinancialPeriodDetail | null> = ref<FinancialPeriodDetail | null>(null)
  activeBODetail: Ref<BODetail | null> = ref<BODetail | null>(null)
  isPinned: Ref<boolean> = ref<boolean>(false)
  private closeTimer: ReturnType<typeof setTimeout> | null = null

  calendarRef: Ref<InstanceType<typeof FullCalendar> | null> = ref(null)
  searchQuery: Ref<string> = ref<string>("")

  annualReturnCalendar: Ref<AnnualReturnCalendar> = ref<AnnualReturnCalendar>(new AnnualReturnCalendar("", "", []))
  financialPeriodCalendar = ref<FinancialPeriodCalendar>(new FinancialPeriodCalendar("", "", []))
  boCalendar: Ref<BOCalendar> = ref<BOCalendar>(new BOCalendar("", "", []))

  isFetchingPaidAnnualReturnRequests: Ref<boolean> = ref<boolean>(false)
  paidAnnualReturnRequests = ref<CompanyAnnualReturnRequest[]>([])
  private hasLoadedPaidRequests = false

  dateContextMenu: Ref<DateContextMenu | null> = ref<DateContextMenu | null>(null)
  selectedLodgementDate: Ref<string> = ref<string>("")
  isAddLodgementModalOpen: Ref<boolean> = ref<boolean>(false)

  focusedEventKey: Ref<string | null> = ref<string | null>(null)

  myDataRecords: Ref<Record<string, MyDataDocuments | null>> = ref<Record<string, MyDataDocuments | null>>({})

  async fetchData(): Promise<void> {
    if (this.isLoading.value) return

    this.isLoading.value = true

    try {
      await Promise.all([this.fetchAnnualReturnCalendar(), this.fetchFinancialPeriodCalendar(), this.fetchBOCalendar()])
      this.fetchMydataDocuments()
    } catch (e) {
      console.error("Failed to fetch calendar data:", e)
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchAnnualReturnCalendar(): Promise<void> {
    this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, [])
    const repository = useAdminToDoStore()
    const response = await repository.fetchAnnualReturnCompleteCalendar(this.filter)

    this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, response)
  }

  async fetchFinancialPeriodCalendar(): Promise<void> {
    this.financialPeriodCalendar.value = new FinancialPeriodCalendar(this.startDate.value, this.endDate.value, [])
    const repository = useAdminToDoStore()
    const response = await repository.fetchFyeCalendar(this.filter)

    this.financialPeriodCalendar.value = new FinancialPeriodCalendar(
      this.startDate.value,
      this.endDate.value,
      response.data
    )
  }

  async fetchBOCalendar(): Promise<void> {
    this.boCalendar.value = new BOCalendar(this.startDate.value, this.endDate.value, [])
    const repository = useAdminToDoStore()
    const response = await repository.fetchBoCalendar(this.filter)

    this.boCalendar.value = new BOCalendar(this.startDate.value, this.endDate.value, response.data)
  }

  async fetchPaidAnnualReturnRequests(force = false): Promise<void> {
    if (this.isFetchingPaidAnnualReturnRequests.value) return
    if (this.hasLoadedPaidRequests && !force) return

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
      this.hasLoadedPaidRequests = true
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

    this.visibleStartDate.value = this.dayjs(dateInfo.start).format("YYYY-MM-DD")
    this.visibleEndDate.value = this.dayjs(dateInfo.end).format("YYYY-MM-DD")

    const activeMonth = this.dayjs(dateInfo.start).add(15, "days")
    const monthKey = activeMonth.format("YYYY-MM")

    if (
      monthKey === this.activeMonthKey.value &&
      (this.annualReturnCalendar.value.items.length > 0 ||
        this.financialPeriodCalendar.value.items.length > 0 ||
        this.boCalendar.value.items.length > 0)
    ) {
      return
    }

    this.activeMonthKey.value = monthKey
    this.startDate.value = activeMonth.subtract(14, "days").startOf("day").format("YYYY-MM-DD")
    this.endDate.value = activeMonth.add(14, "days").endOf("day").format("YYYY-MM-DD")

    await this.fetchData()
  }

  onCalendarModeChanged(mode: CalendarMode): void {
    this.closeDetail()
    this.calendarMode.value = mode
  }

  onPaymentFilterChanged(filter: PaymentFilter): void {
    this.closeDetail()
    this.selectedPaymentFilter.value = filter
  }

  onFinancialPeriodFilterChanged(filter: FinancialPeriodFilter): void {
    this.closeDetail()
    this.selectedFinancialPeriodFilter.value = filter
  }

  onBOFilterChanged(filter: BOFilter): void {
    this.closeDetail()
    this.selectedBOFilter.value = filter
  }

  private parseDocumentDate(rawDate: string): ReturnType<typeof this.dayjs> | null {
    if (!rawDate) return null
    const cleaned = rawDate.trim()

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

  private findMyDataFinancialStatementDoc(
    companyId: string,
    fyeDate: string,
    lastDateToLodge: string
  ): MyDataDocument | undefined {
    const record = this.myDataRecords.value[companyId] ?? null
    if (!record) return undefined

    const cycleStart = this.dayjs(fyeDate).startOf("day")
    const cycleMaxEnd = this.dayjs(lastDateToLodge).add(60, "days").endOf("day")

    return record.documents.find((d: MyDataDocument) => {
      const parsedDocDate = this.parseDocumentDate(d.documentDate)
      if (!parsedDocDate) return false

      const isFinancialStatementDoc =
        StringUtil.contains(d.formType, "557") ||
        StringUtil.contains(d.formType, "FS-MPERS") ||
        StringUtil.contains(d.formType, "FS-MFRS") ||
        StringUtil.contains(d.formDescription, "annual report") ||
        StringUtil.contains(d.formDescription, "financial statement")

      if (!isFinancialStatementDoc) return false

      const docTime = parsedDocDate.startOf("day").valueOf()
      return docTime >= cycleStart.valueOf() && docTime <= cycleMaxEnd.valueOf()
    })
  }

  private resolveCompanyStatus(
    company: AnnualReturnCalendarItemCompany,
    bucket: "paid" | "unpaid",
    matchedMyDataDoc?: MyDataDocument
  ): CalendarRecordStatus {
    if (matchedMyDataDoc) {
      return "lodged"
    }

    const rawStatus = (company.status ?? "").trim().toLowerCase()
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

  private formatFinancialPeriodEventLabel(eventType: FinancialPeriodEventType): string {
    const isMalay = this.language.isMalay()
    switch (eventType) {
      case "fye_end":
        return isMalay ? "Tamat Tahun Kewangan (FYE)" : "Financial Year End (FYE)"
      case "circulate_due":
        return isMalay ? "Tarikh Akhir Edaran" : "Circulate Due"
      case "lodge_due":
        return isMalay ? "Tarikh Akhir Serah Simpan" : "Lodge Due"
    }
  }

  private formatBOStatusLabel(status: BOStatus): string {
    const isMalay = this.language.isMalay()
    return status === "completed" ? (isMalay ? "Selesai" : "Completed") : isMalay ? "Menunggu Serah Simpan" : "Pending"
  }

  private deduceFinancialPeriodDates(
    eventType: FinancialPeriodEventType,
    dateStr: string,
    company?: FinancialPeriodCalendarItemCompany
  ): { fyeDate: string; circulateDeadline: string; lastDateToLodge: string } {
    const format = (val: string | null | undefined) =>
      val && this.dayjs(val).isValid() ? this.dayjs(val).format("YYYY-MM-DD") : null

    const eot = company?.eot ?? null
    if (eot) {
      const eotFye = format(eot.financialYearEndDate)
      const eotCirculate = format(eot.circulationDueDate)

      const fyeDate =
        eotFye ?? (eotCirculate ? this.dayjs(eotCirculate).subtract(6, "month").format("YYYY-MM-DD") : null)
      const circulateDeadline =
        eotCirculate ?? (eotFye ? this.dayjs(eotFye).add(6, "month").format("YYYY-MM-DD") : null)
      const lastDateToLodge = circulateDeadline
        ? this.dayjs(circulateDeadline).add(30, "day").format("YYYY-MM-DD")
        : null

      if (fyeDate && circulateDeadline && lastDateToLodge) {
        return { fyeDate, circulateDeadline, lastDateToLodge }
      }
    }

    const d = this.dayjs(dateStr)

    switch (eventType) {
      case "fye_end": {
        const fyeDate = d
        const circulateDeadline = fyeDate.add(6, "month")
        const lastDateToLodge = circulateDeadline.add(30, "day")
        return {
          fyeDate: fyeDate.format("YYYY-MM-DD"),
          circulateDeadline: circulateDeadline.format("YYYY-MM-DD"),
          lastDateToLodge: lastDateToLodge.format("YYYY-MM-DD"),
        }
      }
      case "circulate_due": {
        const circulateDeadline = d
        const fyeDate = circulateDeadline.subtract(6, "month")
        const lastDateToLodge = circulateDeadline.add(30, "day")
        return {
          fyeDate: fyeDate.format("YYYY-MM-DD"),
          circulateDeadline: circulateDeadline.format("YYYY-MM-DD"),
          lastDateToLodge: lastDateToLodge.format("YYYY-MM-DD"),
        }
      }
      case "lodge_due": {
        const lastDateToLodge = d
        const circulateDeadline = lastDateToLodge.subtract(1, "month")
        const fyeDate = circulateDeadline.subtract(6, "month")
        return {
          fyeDate: fyeDate.format("YYYY-MM-DD"),
          circulateDeadline: circulateDeadline.format("YYYY-MM-DD"),
          lastDateToLodge: lastDateToLodge.format("YYYY-MM-DD"),
        }
      }
    }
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

  private normalizedFinancialPeriodRecords = computed<NormalizedFinancialPeriodEvent[]>(() => {
    const events: NormalizedFinancialPeriodEvent[] = []

    this.financialPeriodCalendar.value.items.forEach((data: any) => {
      const item = new FinancialPeriodCalendarItem(data)
      const dateStr = this.dayjs(item.date).format("YYYY-MM-DD")

      const pushEvent = (company: FinancialPeriodCalendarItemCompany, eventType: FinancialPeriodEventType) => {
        const { fyeDate, circulateDeadline, lastDateToLodge } = this.deduceFinancialPeriodDates(
          eventType,
          dateStr,
          company
        )
        const matchedDoc = this.findMyDataFinancialStatementDoc(company.id, fyeDate, lastDateToLodge)
        const parsedLodgedDate = matchedDoc ? this.parseDocumentDate(matchedDoc.documentDate) : null
        const isLodged = Boolean(matchedDoc)
        const paidAt = company.paidAt
        const paymentStatus = !StringUtil.isNullOrEmpty(company.paidAt) ? "paid" : "unpaid"

        events.push({
          company,
          eventType,
          displayStatus: isLodged ? "lodged" : eventType,
          paymentStatus,
          date: dateStr,
          fyeDate,
          circulateDeadline,
          lastDateToLodge,
          isLodged,
          lodgedOn: parsedLodgedDate ? parsedLodgedDate.format("YYYY-MM-DD") : null,
          paidAt,
          hasEot: Boolean(company.hasEot),
          isEotDate: Boolean(company.isEotDate),
          eot: company.eot ?? null,
        })
      }

      item.fyeEnds.forEach((c) => pushEvent(c, "fye_end"))
      item.circulateDue.forEach((c) => pushEvent(c, "circulate_due"))
      item.lodgeDue.forEach((c) => pushEvent(c, "lodge_due"))
    })

    return events
  })

  private normalizedBORecords = computed<NormalizedBORecord[]>(() => {
    const seen = new Set<string>()
    const records: NormalizedBORecord[] = []

    this.boCalendar.value.items.forEach((item: BOCalendarItem) => {
      item.companies.forEach((c: BOCalendarItemCompany) => {
        const incorporatedAt = c.incorporatedAt ? this.dayjs(c.incorporatedAt).format("YYYY-MM-DD") : ""
        if (!incorporatedAt) return

        const dedupeKey = `${c.id}-${incorporatedAt}`
        if (seen.has(dedupeKey)) return
        seen.add(dedupeKey)

        const lastDateToSubmit = c.lastDateToSubmit
          ? this.dayjs(c.lastDateToSubmit).format("YYYY-MM-DD")
          : this.dayjs(incorporatedAt).add(60, "days").format("YYYY-MM-DD")

        const rawCompleted = c.isCompleted as unknown
        const isCompleted =
          rawCompleted === true ||
          rawCompleted === 1 ||
          String(rawCompleted).trim().toLowerCase() === "1" ||
          String(rawCompleted).trim().toLowerCase() === "true"

        const status: BOStatus = isCompleted ? "completed" : "pending"
        const completedAt =
          c.completedAt && this.dayjs(c.completedAt).isValid() ? this.dayjs(c.completedAt).format("YYYY-MM-DD") : null

        records.push({
          company: c,
          status,
          incorporatedAt,
          lastDateToSubmit,
          isCompleted,
          completedAt,
        })
      })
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
          mode: "annual_return" as CalendarMode,
          companyId: c.id,
          companyName: c.name,
          annualReturnDate,
          lastLodgementDate,
          lodgedOn,
          paidAt,
          paymentStatus: status,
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

  private buildFinancialPeriodEventsForFilter(filter: FinancialPeriodFilter): EventInput[] {
    const events: EventInput[] = []

    this.normalizedFinancialPeriodRecords.value.forEach((record) => {
      if (filter === "paid") {
        if (record.paymentStatus !== "paid") return
      } else if (filter !== "all" && filter !== record.displayStatus) {
        return
      }

      if (!this.matchesSearch(record.company.name)) return
      if (!this.isDateInActiveMonth(record.date)) return

      const cfg = FINANCIAL_PERIOD_CONFIG[record.displayStatus]
      const key = `fp-${record.displayStatus}-${record.company.id}-${record.date}`

      const firstFyeMeta = this.classifyFirstFye(
        record.company.incorporatedAt || null,
        record.fyeDate,
        record.company.isFirst
      )

      const eotTag = record.hasEot ? " [EOT]" : ""

      events.push({
        id: key,
        groupId: cfg.groupId,
        title: `${cfg.prefix} ${record.company.name} SDN BHD${eotTag}`,
        start: record.date,
        allDay: true,
        color: cfg.color,
        contrastColor: cfg.contrastColor,
        className: `fp-event ${cfg.className}${record.hasEot ? " has-eot" : ""}${record.isEotDate ? " is-eot-date" : ""}`,
        extendedProps: {
          mode: "financial_period" as CalendarMode,
          companyId: record.company.id,
          companyName: record.company.name,
          eventType: record.eventType,
          displayStatus: record.displayStatus,
          paymentStatus: record.paymentStatus,
          eventLabel: record.isLodged
            ? this.language.isMalay()
              ? "Telah Diserah Simpan"
              : "Lodged"
            : this.formatFinancialPeriodEventLabel(record.eventType),
          isFirst: record.company.isFirst,
          isLodged: record.isLodged,
          lodgedOn: record.lodgedOn,
          incorporatedAt: record.company.incorporatedAt || null,
          fyeDate: record.fyeDate,
          statutoryFyeDate: record.company.statutoryFyeDate || null,
          directorFyeDate: record.company.directorFyeDate || null,
          paidAt: record.paidAt,
          circulateDeadline: record.circulateDeadline,
          lastDateToLodge: record.lastDateToLodge,
          fyeClassification: firstFyeMeta.fyeClassification,
          fyeClassificationLabel: firstFyeMeta.fyeClassificationLabel,
          monthsFromIncorporation: firstFyeMeta.monthsFromIncorporation,
          hasEot: record.hasEot,
          isEotDate: record.isEotDate,
          eot: record.eot,
        },
      })
    })

    return events
  }

  private buildBOEventsForFilter(filter: BOFilter): EventInput[] {
    const events: EventInput[] = []
    const focusedKey = this.focusedEventKey.value

    this.normalizedBORecords.value.forEach(({ company: c, status, incorporatedAt, lastDateToSubmit, completedAt }) => {
      if (filter !== "all" && filter !== status) return
      if (!this.matchesSearch(c.name)) return

      const cfg = BO_CONFIG[status]
      const key = `bo-${status}-${c.id}-${incorporatedAt}`
      const isFocused = focusedKey === key

      const sharedExtendedProps = {
        mode: "bo" as CalendarMode,
        companyId: c.id,
        companyName: c.name,
        incorporatedAt,
        lastDateToSubmit,
        status,
        statusLabel: this.formatBOStatusLabel(status),
        completedAt,
      }

      if (isFocused) {
        if (this.isSpanInActiveMonth(incorporatedAt, lastDateToSubmit)) {
          events.push({
            id: key,
            groupId: cfg.groupId,
            title: `${c.name} SDN BHD (${this.dayjs(incorporatedAt).format("DD MMM")} – ${this.dayjs(lastDateToSubmit).format("DD MMM YYYY")})`,
            start: incorporatedAt,
            end: this.dayjs(lastDateToSubmit).add(1, "day").format("YYYY-MM-DD"),
            allDay: true,
            color: cfg.color,
            contrastColor: cfg.contrastColor,
            className: `bo-event ${cfg.className} is-focused-span`,
            extendedProps: sharedExtendedProps,
          })
        }
        return
      }

      if (this.isDateInActiveMonth(incorporatedAt)) {
        events.push({
          id: key,
          groupId: cfg.groupId,
          title: `INC: ${c.name} SDN BHD`,
          start: incorporatedAt,
          end: this.dayjs(incorporatedAt).add(1, "day").format("YYYY-MM-DD"),
          allDay: true,
          color: cfg.color,
          contrastColor: cfg.contrastColor,
          className: `bo-event ${cfg.className}`,
          extendedProps: sharedExtendedProps,
        })
      }

      if (cfg.showDeadlineMarker && this.isDateInActiveMonth(lastDateToSubmit)) {
        events.push({
          id: `bo-due-${c.id}-${lastDateToSubmit}`,
          groupId: cfg.groupId,
          title: `${cfg.deadlinePrefix} ${c.name} SDN BHD`,
          start: lastDateToSubmit,
          allDay: true,
          color: cfg.color,
          contrastColor: cfg.contrastColor,
          className: `bo-event ${cfg.className} bo-deadline`,
          extendedProps: sharedExtendedProps,
        })
      }
    })

    return events
  }

  private getPopoverPosition(jsEvent: MouseEvent): { top: number; left: number; placement: "top" | "bottom" } {
    const popoverWidth = 360
    const popoverHeight = 240
    const offset = 12
    const viewportPadding = 16

    const viewportWidth = document.documentElement.clientWidth
    const viewportHeight = document.documentElement.clientHeight

    const maxLeft = viewportWidth - popoverWidth - viewportPadding
    const left =
      jsEvent.clientX + offset + popoverWidth > viewportWidth - viewportPadding
        ? Math.max(viewportPadding, jsEvent.clientX - popoverWidth - offset)
        : Math.max(viewportPadding, Math.min(jsEvent.clientX + offset, maxLeft))

    const showAbove = jsEvent.clientY + popoverHeight + offset > viewportHeight - viewportPadding
    const top = showAbove
      ? Math.max(viewportPadding, jsEvent.clientY - popoverHeight - offset)
      : jsEvent.clientY + offset

    return {
      top,
      left,
      placement: showAbove ? "top" : "bottom",
    }
  }

  private buildDetailFromEvent(event: EventClickArg["event"], jsEvent: MouseEvent): AnnualReturnDetail {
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
      position: this.getPopoverPosition(jsEvent),
    }
  }

  private buildFinancialPeriodDetailFromEvent(
    event: EventClickArg["event"],
    jsEvent: MouseEvent
  ): FinancialPeriodDetail {
    const formatOrNull = (val: string | null) =>
      val && this.dayjs(val).isValid() ? this.dayjs(val).format("D MMM YYYY") : null

    const rawEot = event.extendedProps.eot as CompanyAuditExtensionOfTime | null

    const toIsoDate = (val: string | null | undefined) =>
      val && this.dayjs(val).isValid() ? this.dayjs(val).format("YYYY-MM-DD") : null
    const getExtensionDays = (baseIso: string | null, eotIso: string | null, fallbackDays: number): number => {
      if (!baseIso || !eotIso) return fallbackDays
      const diff = this.dayjs(eotIso).startOf("day").diff(this.dayjs(baseIso).startOf("day"), "day")
      return diff > 0 ? diff : fallbackDays
    }

    const baseCirculateIso = toIsoDate(rawEot?.circulationDueDate || event.extendedProps.circulateDeadline)
    const eotCirculateIso = toIsoDate(rawEot?.proposedExtensionOfTimeDueDate)
    const isLodgementOnlyEot = Boolean(baseCirculateIso && eotCirculateIso && baseCirculateIso === eotCirculateIso)

    const hasCirculationEot = Boolean(rawEot && eotCirculateIso && !isLodgementOnlyEot)

    const baseLodgeIso = toIsoDate(event.extendedProps.lastDateToLodge)
    const eotLodgeIso = toIsoDate(rawEot?.proposedLodgmentDueDate)
    const hasLodgementEot = Boolean(rawEot && eotLodgeIso && baseLodgeIso !== eotLodgeIso)

    const circulationExtensionDays = getExtensionDays(
      baseCirculateIso,
      eotCirculateIso,
      rawEot?.proposedExtensionOfTimePeriod ?? 0
    )
    const lodgementExtensionDays = getExtensionDays(baseLodgeIso, eotLodgeIso, rawEot?.proposedLodgmentPeriod ?? 0)

    const eotSummary = rawEot
      ? {
          id: rawEot.id ?? "",
          status: (rawEot as any).status ?? null,
          originalCirculationDueDate: formatOrNull(rawEot.circulationDueDate),
          proposedExtensionOfTimePeriod: rawEot.proposedExtensionOfTimePeriod,
          proposedExtensionOfTimePeriodLabel: this.formatEotMonths(circulationExtensionDays),
          proposedExtensionOfTimeDueDate: formatOrNull(rawEot.proposedExtensionOfTimeDueDate),
          proposedLodgmentPeriod: rawEot.proposedLodgmentPeriod,
          proposedLodgmentPeriodLabel: this.formatEotMonths(lodgementExtensionDays),
          proposedLodgmentDueDate: formatOrNull(rawEot.proposedLodgmentDueDate),
          reasons: rawEot.reasons || null,
          isLodgementOnlyEot,
          hasCirculationEot,
          hasLodgementEot,
        }
      : null

    return {
      id: event.extendedProps.companyId,
      companyName: event.extendedProps.companyName,
      eventType: event.extendedProps.eventType,
      displayStatus: event.extendedProps.displayStatus,
      paymentStatus: event.extendedProps.paymentStatus,
      eventLabel: event.extendedProps.eventLabel,
      isFirst: Boolean(event.extendedProps.isFirst),
      isLodged: Boolean(event.extendedProps.isLodged),
      lodgedOn: formatOrNull(event.extendedProps.lodgedOn),
      incorporatedAt: formatOrNull(event.extendedProps.incorporatedAt),
      fyeDate: formatOrNull(event.extendedProps.fyeDate),
      statutoryFyeDate: formatOrNull(event.extendedProps.statutoryFyeDate),
      directorFyeDate: formatOrNull(event.extendedProps.directorFyeDate),
      paidAt: formatOrNull(event.extendedProps.paidAt),
      circulateDeadline: formatOrNull(event.extendedProps.circulateDeadline),
      lastDateToLodge: formatOrNull(event.extendedProps.lastDateToLodge),
      fyeClassification: event.extendedProps.fyeClassification ?? null,
      fyeClassificationLabel: event.extendedProps.fyeClassificationLabel ?? null,
      monthsFromIncorporation: event.extendedProps.monthsFromIncorporation ?? null,
      hasEot: Boolean(event.extendedProps.hasEot),
      isEotDate: Boolean(event.extendedProps.isEotDate),
      eot: eotSummary,
      position: this.getPopoverPosition(jsEvent),
    }
  }

  private buildBODetailFromEvent(event: EventClickArg["event"], jsEvent: MouseEvent): BODetail {
    const rawCompletedAt = event.extendedProps.completedAt
    return {
      id: event.extendedProps.companyId,
      companyName: event.extendedProps.companyName,
      incorporatedAt: this.dayjs(event.extendedProps.incorporatedAt).format("D MMM YYYY"),
      lastDateToSubmit: this.dayjs(event.extendedProps.lastDateToSubmit).format("D MMM YYYY"),
      status: event.extendedProps.status,
      statusLabel: event.extendedProps.statusLabel,
      completedAt:
        rawCompletedAt && this.dayjs(rawCompletedAt).isValid() ? this.dayjs(rawCompletedAt).format("D MMM YYYY") : null,
      position: this.getPopoverPosition(jsEvent),
    }
  }

  onEventClicked(info: EventClickArg): void {
    this.clearCloseTimer()
    this.closeDateContextMenu()

    if (info.event.extendedProps.mode === "financial_period") {
      return
    }

    if (info.event.extendedProps.mode === "bo") {
      const boKey = `bo-${info.event.extendedProps.status}-${info.event.extendedProps.companyId}-${info.event.extendedProps.incorporatedAt}`
      this.focusedEventKey.value = this.focusedEventKey.value === boKey ? null : boKey
      return
    }

    const eventKey = `${info.event.extendedProps.paymentStatus}-${info.event.extendedProps.companyId}-${info.event.extendedProps.annualReturnDate}`
    this.focusedEventKey.value = this.focusedEventKey.value === eventKey ? null : eventKey
  }

  onEventMouseEnter(info: EventHoverArg): void {
    if (this.isPinned.value) return

    this.clearCloseTimer()
    if (info.event.extendedProps.mode === "financial_period") {
      this.activeDetail.value = null
      this.activeBODetail.value = null
      this.activeFinancialPeriodDetail.value = this.buildFinancialPeriodDetailFromEvent(info.event, info.jsEvent)
      return
    }

    if (info.event.extendedProps.mode === "bo") {
      this.activeDetail.value = null
      this.activeFinancialPeriodDetail.value = null
      this.activeBODetail.value = this.buildBODetailFromEvent(info.event, info.jsEvent)
      return
    }

    this.activeFinancialPeriodDetail.value = null
    this.activeBODetail.value = null
    this.activeDetail.value = this.buildDetailFromEvent(info.event, info.jsEvent)
  }

  onEventMouseLeave(): void {
    if (this.isPinned.value) return

    this.closeTimer = setTimeout(() => {
      this.activeDetail.value = null
      this.activeFinancialPeriodDetail.value = null
      this.activeBODetail.value = null
    }, 150)
  }

  onPopoverMouseEnter(): void {
    this.clearCloseTimer()
  }

  onPopoverMouseLeave(): void {
    if (this.isPinned.value) return
    this.activeDetail.value = null
    this.activeFinancialPeriodDetail.value = null
    this.activeBODetail.value = null
  }

  closeDetail(): void {
    this.clearCloseTimer()
    this.isPinned.value = false
    this.activeDetail.value = null
    this.activeFinancialPeriodDetail.value = null
    this.activeBODetail.value = null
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

  private formatEotMonths(days: number): string {
    const months = Number((days / 30).toFixed(1))
    const isMalay = this.language.isMalay()
    const unit = isMalay ? "bulan" : months === 1 ? "month" : "months"
    return `+${months} ${unit}`
  }

  get filter(): Filter {
    const filter = new Filter()
    filter.startDate = this.startDate.value
    filter.endDate = this.endDate.value
    return filter
  }

  // Annual Return Counts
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

  // Financial Period Counts
  get fpLodgedCount(): number {
    return this.buildFinancialPeriodEventsForFilter("lodged").length
  }

  get fpPaidCount(): number {
    return this.buildFinancialPeriodEventsForFilter("paid").length
  }

  get fyeEndCount(): number {
    return this.buildFinancialPeriodEventsForFilter("fye_end").length
  }

  get circulateDueCount(): number {
    return this.buildFinancialPeriodEventsForFilter("circulate_due").length
  }

  get lodgeDueCount(): number {
    return this.buildFinancialPeriodEventsForFilter("lodge_due").length
  }

  get financialPeriodTotalCount(): number {
    return this.fpLodgedCount + this.fyeEndCount + this.circulateDueCount + this.lodgeDueCount
  }

  // BO Counts
  get boCompletedCount(): number {
    return this.buildBOEventsForFilter("completed").length
  }

  get boPendingCount(): number {
    return this.buildBOEventsForFilter("pending").length
  }

  get boTotalCount(): number {
    return this.boCompletedCount + this.boPendingCount
  }

  get calendarModeOptions(): Array<{ key: CalendarMode; label: string }> {
    const isMalay = this.language.isMalay()
    return [
      {
        key: "annual_return",
        label: isMalay ? "Penyata Tahunan" : "Annual Return",
      },
      {
        key: "financial_period",
        label: isMalay ? "Penyata Kewangan" : "Financial Statements",
      },
      {
        key: "bo",
        label: isMalay ? "Pemilikan Benefisial (BO)" : "Beneficial Ownership (BO)",
      },
    ]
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

  get financialPeriodFilterOptions(): Array<{ key: FinancialPeriodFilter; label: string; count: number }> {
    const isMalay = this.language.isMalay()
    return [
      {
        key: "all",
        label: isMalay ? "Semua" : "All",
        count: this.financialPeriodTotalCount,
      },
      {
        key: "lodged",
        label: isMalay ? "Telah Diserah Simpan" : "Lodged",
        count: this.fpLodgedCount,
      },
      {
        key: "paid",
        label: isMalay ? "Bayaran Diterima" : "Payment Received",
        count: this.fpPaidCount,
      },
      {
        key: "fye_end",
        label: isMalay ? "Tamat Tahun Kewangan" : "FYE End",
        count: this.fyeEndCount,
      },
      {
        key: "circulate_due",
        label: isMalay ? "Tarikh Akhir Edaran" : "Circulate Due",
        count: this.circulateDueCount,
      },
      {
        key: "lodge_due",
        label: isMalay ? "Tarikh Akhir Serah Simpan" : "Lodge Due",
        count: this.lodgeDueCount,
      },
    ]
  }

  get boFilterOptions(): Array<{ key: BOFilter; label: string; count: number }> {
    const isMalay = this.language.isMalay()
    return [
      {
        key: "all",
        label: isMalay ? "Semua" : "All",
        count: this.boTotalCount,
      },
      {
        key: "completed",
        label: isMalay ? "Selesai" : "Completed",
        count: this.boCompletedCount,
      },
      {
        key: "pending",
        label: isMalay ? "Menunggu" : "Pending",
        count: this.boPendingCount,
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
    events: this.activeCalendarEvents,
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

  get activeCalendarEvents(): EventInput[] {
    if (this.calendarMode.value === "financial_period") {
      return this.financialPeriodEvents
    }
    if (this.calendarMode.value === "bo") {
      return this.boEvents
    }
    return this.annualReturnEvents
  }

  get annualReturnEvents(): EventInput[] {
    return this.buildEventsForStatus(this.selectedPaymentFilter.value)
  }

  get financialPeriodEvents(): EventInput[] {
    return this.buildFinancialPeriodEventsForFilter(this.selectedFinancialPeriodFilter.value)
  }

  get boEvents(): EventInput[] {
    return this.buildBOEventsForFilter(this.selectedBOFilter.value)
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

  get financialPeriodDetailLabels() {
    const isMalay = this.language.isMalay()
    return {
      firstFye: isMalay ? "Tahun Kewangan Pertama" : "First FYE",
      directorSet: isMalay ? "Tetapan Syarikat" : "Company-Set",
      statutory: isMalay ? "Statutori" : "Statutory",
      statutoryFyeDate: isMalay ? "FYE Statutori" : "Statutory FYE",
      directorFyeDate: isMalay ? "FYE Pengarah" : "Director FYE",
      lodgedOn: isMalay ? "Tarikh Diserah Simpan" : "Lodged On",
      incorporatedAt: isMalay ? "Tarikh Penubuhan" : "Incorporated Date",
      fyeDate: isMalay ? "Tarikh FYE" : "FYE Date",
      circulateDeadline: isMalay ? "Tarikh Akhir Edaran" : "Circulate Deadline",
      lastDateToLodge: isMalay ? "Tarikh Akhir Serah Simpan" : "Last Date to Lodge",
      paymentDate: isMalay ? "Status Bayaran" : "Payment Status",
      eot: isMalay ? "Lanjutan Masa (EOT)" : "Extension of Time (EOT)",
      hasEot: isMalay ? "Ada EOT" : "Has EOT",
      eotDate: isMalay ? "Tarikh EOT" : "EOT Date",
      eotSectionTitle: isMalay ? "Butiran EOT" : "EOT Details",
      eotCirculationDue: isMalay ? "Edaran (EOT)" : "Circulate Due (EOT)",
      eotLodgmentDue: isMalay ? "Serah Simpan (EOT)" : "Lodge Due (EOT)",
      eotOriginalCirculationDue: isMalay ? "Edaran Asal" : "Original Circulate Due",
      eotDays: isMalay ? "bulan" : "months",
      eotReason: isMalay ? "Sebab" : "Reason",
    }
  }

  get boDetailLabels() {
    const isMalay = this.language.isMalay()
    return {
      incorporatedAt: isMalay ? "Tarikh Penubuhan" : "Incorporated Date",
      lastDateToSubmit: isMalay ? "Tarikh Akhir Serah Simpan" : "Last Date to Submit",
      status: isMalay ? "Status BO (Seksyen 60B)" : "BO Status (Section 60B)",
      completedAt: isMalay ? "Tarikh Selesai" : "Completed On",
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
    const arIds = this.annualReturnCalendar.value.items.flatMap((arci: AnnualReturnCalendarItem) => [
      ...arci.companiesPaid.map((c: AnnualReturnCalendarItemCompany) => c.id),
      ...arci.companiesUnpaid.map((c: AnnualReturnCalendarItemCompany) => c.id),
    ])

    const fpIds = this.financialPeriodCalendar.value.items.flatMap((fpci: any) => [
      ...fpci.fyeEnds.map((c: FinancialPeriodCalendarItemCompany) => c.id),
      ...fpci.circulateDue.map((c: FinancialPeriodCalendarItemCompany) => c.id),
      ...fpci.lodgeDue.map((c: FinancialPeriodCalendarItemCompany) => c.id),
    ])

    return [...new Set([...arIds, ...fpIds].filter(Boolean))]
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

  get selectedYear(): number {
    if (this.activeMonthKey.value) {
      return Number(this.activeMonthKey.value.split("-")[0])
    }
    return this.dayjs().year()
  }

  get selectedMonth(): number {
    if (this.activeMonthKey.value) {
      return Number(this.activeMonthKey.value.split("-")[1])
    }
    return this.dayjs().month() + 1
  }

  get monthOptions(): Array<{ value: number; label: string }> {
    const isMalay = this.language.isMalay()
    const en = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ]
    const ms = [
      "Januari",
      "Februari",
      "Mac",
      "April",
      "Mei",
      "Jun",
      "Julai",
      "Ogos",
      "September",
      "Oktober",
      "November",
      "Disember",
    ]
    const names = isMalay ? ms : en
    return names.map((label, idx) => ({ value: idx + 1, label }))
  }

  get yearOptions(): number[] {
    const currentYear = this.dayjs().year()
    return Array.from({ length: 7 }, (_, i) => currentYear - 3 + i)
  }

  onMonthYearChanged(month: number, year: number): void {
    const paddedMonth = String(month).padStart(2, "0")
    this.jumpToDate(`${year}-${paddedMonth}-01`)
  }

  private classifyFirstFye(
    incorporatedAt: string | null | undefined,
    fyeDate: string,
    isFirst: boolean
  ): {
    fyeClassification: FyeDateClassification | null
    fyeClassificationLabel: string | null
    monthsFromIncorporation: number | null
  } {
    if (!isFirst || !incorporatedAt) {
      return {
        fyeClassification: null,
        fyeClassificationLabel: null,
        monthsFromIncorporation: null,
      }
    }

    const incorp = this.dayjs(incorporatedAt).startOf("day")
    const fye = this.dayjs(fyeDate).startOf("day")

    if (!incorp.isValid() || !fye.isValid()) {
      return {
        fyeClassification: null,
        fyeClassificationLabel: null,
        monthsFromIncorporation: null,
      }
    }

    const exactMonths = fye.diff(incorp, "month", true)
    const displayMonths = Number(exactMonths.toFixed(1))
    const isMalay = this.language.isMalay()

    if (exactMonths < 17) {
      return {
        fyeClassification: "director_set",
        fyeClassificationLabel: isMalay
          ? "Ditetapkan oleh Pengarah (< 17 bulan dari tarikh penubuhan)"
          : "Director-set (< 17 months from incorp date)",
        monthsFromIncorporation: displayMonths,
      }
    }

    if (exactMonths >= 17 && exactMonths <= 18) {
      return {
        fyeClassification: "statutory_18m",
        fyeClassificationLabel: isMalay
          ? "Statutori 18 bulan dari tarikh penubuhan (FYE Pertama)"
          : "Statutory 18 months from incorp date (First FYE)",
        monthsFromIncorporation: displayMonths,
      }
    }

    return {
      fyeClassification: null,
      fyeClassificationLabel: null,
      monthsFromIncorporation: displayMonths,
    }
  }
}
