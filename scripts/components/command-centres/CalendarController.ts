import { Filter } from "~/scripts/library/Filter"
import type { CalendarOptions, EventInput, EventSourceInput } from "@fullcalendar/vue3"
import dayGridPlugin from "@fullcalendar/vue3/daygrid"
import timeGridPlugin from "@fullcalendar/vue3/timegrid"
import interactionPlugin from "@fullcalendar/vue3/interaction"
import classicTheme from "@fullcalendar/vue3/themes/classic"
import {
  AnnualReturnCalendar,
  AnnualReturnCalendarItem,
  AnnualReturnCalendarItemCompany,
} from "~/scripts/models/AnnualReturnCalendar"

export class CalendarController {
  emitEvents: any | null = null

  dayjs = useDayjs()
  time = useLocalTime()
  language = useLanguage()

  startDate: Ref<string> = ref<string>("")
  endDate: Ref<string> = ref<string>("")

  isLoading: Ref<boolean> = ref<boolean>(false)

  annualReturnCalendar: Ref<AnnualReturnCalendar> = ref<AnnualReturnCalendar>(new AnnualReturnCalendar("", "", []))

  constructor(props: any, emitEvents: any) {
    this.emitEvents = emitEvents

    this.startDate.value = this.dayjs().startOf("month").format("YYYY-MM-DD")
    this.endDate.value = this.dayjs().endOf("month").format("YYYY-MM-DD")

    this.fetchData()
  }

  async fetchData(): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    this.isLoading.value = true

    try {
      let repository = useAdminToDoStore()
      let response = await repository.fetchAnnualReturnCalendar(this.filter)

      this.annualReturnCalendar.value = new AnnualReturnCalendar(this.startDate.value, this.endDate.value, response)
    } catch (e) {
    } finally {
      this.isLoading.value = false
    }
  }

  onDateShortCutClicked(selected: string): void {
    if (selected === "this-month") {
      this.startDate.value = this.dayjs().startOf("month").format("YYYY-MM-DD")
      this.endDate.value = this.dayjs().endOf("month").format("YYYY-MM-DD")
    }
  }

  onEventClicked(info: any): void {
    //
  }

  onEventDropped(info: any): void {
    //
  }

  async onDateSelected(dataSelected: any): Promise<void> {
    //dateSelected.startStr //dateSelected.endStr
    this.startDate.value = this.dayjs(dataSelected.startStr).format("YYYY-MM-DD")
    this.endDate.value = this.dayjs(dataSelected.endStr).format("YYYY-MM-DD")

    // await this.fetchData()
  }

  get dateShortCuts(): string[] {
    return ["this-month", "last-month", "next-month"]
  }

  get filter(): Filter {
    let filter = new Filter()
    filter.startDate = this.startDate.value
    filter.endDate = this.endDate.value

    return filter
  }

  get calendarOptions(): CalendarOptions {
    return {
      plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, classicTheme],
      initialView: "dayGridMonth",
      headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,timeGridWeek,timeGridDay",
      },
      editable: true,
      selectable: true,
      events: this.events,
      eventClick: this.onEventClicked.bind(this),
      eventDrop: this.onEventDropped.bind(this),
      select: this.onDateSelected.bind(this),
    }
  }

  get events(): EventInput[] {
    console.log(this.annualReturnEvents)
    return this.annualReturnEvents
  }

  get annualReturnEvents(): EventInput[] {
    let events: EventInput[] = []

    this.annualReturnCalendar.value.items.forEach((item: AnnualReturnCalendarItem) => {
      let itemStartDate = this.dayjs(item.date).startOf("day").format("YYYY-MM-DD")
      let itemEndDate = this.dayjs(item.date).add(30, "days").endOf("day").format("YYYY-MM-DD")

      item.companiesPaid.forEach((c: AnnualReturnCalendarItemCompany) => {
        events.push({
          id: c.id,
          title: c.name,
          start: itemStartDate,
          end: itemEndDate,
        })
      })

      item.companiesUnpaid.forEach((c: AnnualReturnCalendarItemCompany) => {
        events.push({
          id: c.id,
          title: c.name,
          start: itemStartDate,
          end: itemEndDate,
        })
      })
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
