<template>
  <div
    id="command-centres-calendar"
    @keydown.esc="controller.onEscapeKeyClicked()"
  >
    <div
      v-if="controller.isLoading.value"
      class="loader-container"
    >
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </div>

    <div class="calendar-toolbar-controls">
      <div class="calendar-controls-left">
        <div
          class="calendar-mode-toggle"
          role="tablist"
        >
          <button
            v-for="mode in controller.calendarModeOptions"
            :key="mode.key"
            type="button"
            role="tab"
            class="mode-btn"
            :aria-selected="controller.calendarMode.value === mode.key"
            :class="{ 'is-active': controller.calendarMode.value === mode.key }"
            @click="controller.onCalendarModeChanged(mode.key)"
          >
            {{ mode.label }}
          </button>
        </div>

        <div
          v-if="controller.calendarMode.value === 'annual_return'"
          class="calendar-filter-bar"
        >
          <button
            v-for="option in controller.paymentFilterOptions"
            :key="option.key"
            type="button"
            class="filter-pill"
            :class="[
              `filter-pill--${option.key}`,
              { 'is-active': controller.selectedPaymentFilter.value === option.key },
            ]"
            @click="controller.onPaymentFilterChanged(option.key)"
          >
            <span
              v-if="option.key !== 'all'"
              class="status-dot"
            />
            <span class="filter-label">{{ option.label }}</span>
            <span class="filter-count">{{ option.count }}</span>
          </button>
        </div>

        <div
          v-else-if="controller.calendarMode.value === 'financial_period'"
          class="calendar-filter-bar"
        >
          <button
            v-for="option in controller.financialPeriodFilterOptions"
            :key="option.key"
            type="button"
            class="filter-pill"
            :class="[
              `filter-pill--${option.key}`,
              { 'is-active': controller.selectedFinancialPeriodFilter.value === option.key },
            ]"
            @click="controller.onFinancialPeriodFilterChanged(option.key)"
          >
            <span
              v-if="option.key !== 'all'"
              class="status-dot"
            />
            <span class="filter-label">{{ option.label }}</span>
            <span class="filter-count">{{ option.count }}</span>
          </button>
        </div>

        <div
          v-else
          class="calendar-filter-bar"
        >
          <button
            v-for="option in controller.boFilterOptions"
            :key="option.key"
            type="button"
            class="filter-pill"
            :class="[
              `filter-pill--bo-${option.key}`,
              { 'is-active': controller.selectedBOFilter.value === option.key },
            ]"
            @click="controller.onBOFilterChanged(option.key)"
          >
            <span
              v-if="option.key !== 'all'"
              class="status-dot"
            />
            <span class="filter-label">{{ option.label }}</span>
            <span class="filter-count">{{ option.count }}</span>
          </button>
        </div>
      </div>

      <!-- <div class="calendar-month-jump">
        <select
          class="month-year-select"
          :value="controller.selectedMonth"
          aria-label="Select month"
          @change="
            controller.onMonthYearChanged(Number(($event.target as HTMLSelectElement).value), controller.selectedYear)
          "
        >
          <option
            v-for="m in controller.monthOptions"
            :key="m.value"
            :value="m.value"
          >
            {{ m.label }}
          </option>
        </select>

        <select
          class="month-year-select"
          :value="controller.selectedYear"
          aria-label="Select year"
          @change="
            controller.onMonthYearChanged(controller.selectedMonth, Number(($event.target as HTMLSelectElement).value))
          "
        >
          <option
            v-for="y in controller.yearOptions"
            :key="y"
            :value="y"
          >
            {{ y }}
          </option>
        </select>
      </div> -->

      <div class="calendar-search-box">
        <input
          :value="controller.searchQuery.value"
          type="text"
          class="search-input"
          :placeholder="controller.searchPlaceholder"
          @input="controller.onSearchChanged(($event.target as HTMLInputElement).value)"
          @keydown.enter="
            controller.calendarMode.value === 'annual_return' &&
            controller.matchedCompanies.length > 0 &&
            controller.jumpToDate(controller.matchedCompanies[0].annualReturnDate)
          "
        />
        <button
          v-if="controller.searchQuery.value"
          type="button"
          class="clear-search-btn"
          aria-label="Clear search"
          @click="controller.clearSearch()"
        >
          &times;
        </button>
      </div>
    </div>

    <div
      v-if="controller.searchQuery.value && controller.activeCalendarEvents.length === 0 && !controller.isLoading.value"
      class="search-empty-banner"
    >
      {{ controller.noSearchResultsLabel }}
    </div>

    <ClientOnly>
      <FullCalendar
        :ref="controller.calendarRef"
        :options="controller.calendarOptions.value"
      />
    </ClientOnly>

    <ClientOnly>
      <Teleport to="body">
        <div
          v-if="controller.isPinned.value"
          class="detail-popover-backdrop"
          @click="controller.closeDetail()"
        />

        <!-- Annual Return Detail Popover -->
        <div
          v-if="controller.activeDetail.value"
          class="ar-detail-popover"
          :style="{
            top: `${controller.activeDetail.value.position.top}px`,
            left: `${controller.activeDetail.value.position.left}px`,
          }"
          @mouseenter="controller.onPopoverMouseEnter()"
          @mouseleave="controller.onPopoverMouseLeave()"
        >
          <div class="popover-header">
            <h4 class="company-name">
              {{ controller.activeDetail.value.companyName }}
              &nbsp;
              <NuxtLink
                :to="`/sdnbhds/${controller.activeDetail.value.id}`"
                target="_blank"
              >
                <i class="fa-regular fa-arrow-up-right-from-square"></i>
              </NuxtLink>
            </h4>
            <button
              v-if="controller.isPinned.value"
              type="button"
              class="close-btn"
              aria-label="Close details"
              @click="controller.closeDetail()"
            >
              &times;
            </button>
          </div>

          <dl class="detail-list">
            <div class="detail-row">
              <dt>{{ controller.detailLabels.annualReturnDate }}</dt>
              <dd>{{ controller.activeDetail.value.annualReturnDate }}</dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.detailLabels.lastDateToLodge }}</dt>
              <dd class="deadline-text">{{ controller.activeDetail.value.lastDateToLodge }}</dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.detailLabels.paymentStatus }}</dt>
              <dd>
                <span
                  class="status-badge"
                  :class="`status-badge--${controller.activeDetail.value.paymentStatus}`"
                >
                  {{
                    controller.activeDetail.value.paymentStatus === "unpaid"
                      ? controller.detailLabels.unpaid
                      : controller.detailLabels.paid
                  }}
                  <template
                    v-if="
                      controller.activeDetail.value.paymentStatus !== 'unpaid' && controller.activeDetail.value.paidAt
                    "
                  >
                    {{ controller.language.isMalay() ? "pada" : "at" }}
                    {{ controller.activeDetail.value.paidAt }}
                  </template>
                </span>
              </dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.detailLabels.lodgementStatus }}</dt>
              <dd>
                <span class="lodgement-badge">
                  {{ controller.activeDetail.value.lodgementStatus }}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <!-- Financial Period Detail Popover -->
        <div
          v-if="controller.activeFinancialPeriodDetail.value"
          class="ar-detail-popover fp-detail-popover"
          :style="{
            top: `${controller.activeFinancialPeriodDetail.value.position.top}px`,
            left: `${controller.activeFinancialPeriodDetail.value.position.left}px`,
          }"
          @mouseenter="controller.onPopoverMouseEnter()"
          @mouseleave="controller.onPopoverMouseLeave()"
        >
          <div class="popover-header">
            <h4 class="company-name">
              {{ controller.activeFinancialPeriodDetail.value.companyName }} SDN BHD &nbsp;
              <NuxtLink
                :to="`/sdnbhds/${controller.activeFinancialPeriodDetail.value.id}`"
                target="_blank"
              >
                <i class="fa-regular fa-arrow-up-right-from-square"></i>
              </NuxtLink>
            </h4>
            <button
              v-if="controller.isPinned.value"
              type="button"
              class="close-btn"
              aria-label="Close details"
              @click="controller.closeDetail()"
            >
              &times;
            </button>
          </div>

          <div class="fp-popover-badges">
            <span
              class="status-badge"
              :class="`status-badge--${controller.activeFinancialPeriodDetail.value.displayStatus}`"
            >
              {{ controller.activeFinancialPeriodDetail.value.eventLabel }}
            </span>
            <span
              v-if="controller.activeFinancialPeriodDetail.value.isFirst"
              class="first-fye-badge"
            >
              {{ controller.financialPeriodDetailLabels.firstFye }}
            </span>
            <span
              v-if="controller.activeFinancialPeriodDetail.value.paymentStatus === 'paid'"
              class="status-badge"
              :class="`status-badge--${controller.activeFinancialPeriodDetail.value.paymentStatus}`"
            >
              {{ controller.detailLabels.paid }} {{ controller.activeFinancialPeriodDetail.value.paidAt }}
            </span>

            <span
              v-if="controller.activeFinancialPeriodDetail.value.hasEot"
              class="status-badge status-badge--eot"
            >
              {{
                controller.activeFinancialPeriodDetail.value.isEotDate
                  ? controller.financialPeriodDetailLabels.eotDate
                  : controller.financialPeriodDetailLabels.hasEot
              }}
            </span>
          </div>

          <dl class="detail-list">
            <!-- <div
              v-if="controller.activeFinancialPeriodDetail.value.lodgedOn"
              class="detail-row"
            >
              <dt>{{ controller.financialPeriodDetailLabels.lodgedOn }}</dt>
              <dd>{{ controller.activeFinancialPeriodDetail.value.lodgedOn }}</dd>
            </div> -->
            <div
              v-if="controller.activeFinancialPeriodDetail.value.incorporatedAt"
              class="detail-row"
            >
              <dt>{{ controller.financialPeriodDetailLabels.incorporatedAt }}</dt>
              <dd>{{ controller.activeFinancialPeriodDetail.value.incorporatedAt }}</dd>
            </div>
            <div
              v-if="controller.activeFinancialPeriodDetail.value.fyeDate"
              class="detail-row"
            >
              <dt>{{ controller.financialPeriodDetailLabels.fyeDate }}</dt>
              <dd class="fye-date-cell">
                <span
                  v-if="
                    controller.activeFinancialPeriodDetail.value.isFirst &&
                    controller.activeFinancialPeriodDetail.value.fyeClassification
                  "
                  class="fye-marker"
                  :class="`fye-marker--${controller.activeFinancialPeriodDetail.value.fyeClassification}`"
                >
                  {{
                    controller.activeFinancialPeriodDetail.value.fyeClassification === "director_set"
                      ? controller.financialPeriodDetailLabels.directorSet
                      : controller.financialPeriodDetailLabels.statutory
                  }}
                </span>
                <span>{{ controller.activeFinancialPeriodDetail.value.fyeDate }}</span>
              </dd>
            </div>

            <div
              v-if="
                controller.activeFinancialPeriodDetail.value.isFirst &&
                controller.activeFinancialPeriodDetail.value.fyeClassification === 'director_set' &&
                controller.activeFinancialPeriodDetail.value.statutoryFyeDate &&
                controller.activeFinancialPeriodDetail.value.statutoryFyeDate !==
                  controller.activeFinancialPeriodDetail.value.fyeDate
              "
              class="detail-row detail-row--sub"
            >
              <dt>{{ controller.financialPeriodDetailLabels.statutoryFyeDate }}</dt>
              <dd>{{ controller.activeFinancialPeriodDetail.value.statutoryFyeDate }}</dd>
            </div>

            <!-- Show Director FYE directly underneath if current FYE is Statutory -->
            <div
              v-else-if="
                controller.activeFinancialPeriodDetail.value.isFirst &&
                controller.activeFinancialPeriodDetail.value.fyeClassification === 'statutory_18m' &&
                controller.activeFinancialPeriodDetail.value.directorFyeDate &&
                controller.activeFinancialPeriodDetail.value.directorFyeDate !==
                  controller.activeFinancialPeriodDetail.value.fyeDate
              "
              class="detail-row detail-row--sub"
            >
              <dt>{{ controller.financialPeriodDetailLabels.directorFyeDate }}</dt>
              <dd>{{ controller.activeFinancialPeriodDetail.value.directorFyeDate }}</dd>
            </div>

            <div
              v-if="controller.activeFinancialPeriodDetail.value.circulateDeadline"
              class="detail-row"
            >
              <dt>{{ controller.financialPeriodDetailLabels.circulateDeadline }}</dt>
              <dd
                :class="{
                  'is-superseded': controller.activeFinancialPeriodDetail.value.eot?.hasCirculationEot,
                }"
              >
                {{ controller.activeFinancialPeriodDetail.value.circulateDeadline }}
              </dd>
            </div>

            <div
              v-if="controller.activeFinancialPeriodDetail.value.lastDateToLodge"
              class="detail-row"
            >
              <dt>{{ controller.financialPeriodDetailLabels.lastDateToLodge }}</dt>
              <dd
                class="deadline-text"
                :class="{
                  'is-superseded': controller.activeFinancialPeriodDetail.value.eot?.hasLodgementEot,
                }"
              >
                {{ controller.activeFinancialPeriodDetail.value.lastDateToLodge }}
              </dd>
            </div>

            <template
              v-if="
                controller.activeFinancialPeriodDetail.value.hasEot && controller.activeFinancialPeriodDetail.value.eot
              "
            >
              <div class="detail-row detail-row--eot-header">
                <dt>{{ controller.financialPeriodDetailLabels.eotSectionTitle }}</dt>
                <dd v-if="controller.activeFinancialPeriodDetail.value.eot.status">
                  <!-- <span class="lodgement-badge">
                    {{ controller.activeFinancialPeriodDetail.value.eot.status }}
                  </span> -->
                </dd>
              </div>

              <!-- Circulate Due (EOT) -->
              <div
                v-if="
                  controller.activeFinancialPeriodDetail.value.eot.proposedExtensionOfTimeDueDate &&
                  !controller.activeFinancialPeriodDetail.value.eot.isLodgementOnlyEot
                "
                class="detail-row detail-row--sub"
              >
                <dt>{{ controller.financialPeriodDetailLabels.eotCirculationDue }}</dt>
                <dd>
                  {{ controller.activeFinancialPeriodDetail.value.eot.proposedExtensionOfTimeDueDate }}
                  <span class="eot-period">
                    ({{ controller.activeFinancialPeriodDetail.value.eot.proposedExtensionOfTimePeriodLabel }})
                  </span>
                </dd>
              </div>

              <!-- Lodge Due (EOT) -->
              <div
                v-if="controller.activeFinancialPeriodDetail.value.eot.proposedLodgmentDueDate"
                class="detail-row detail-row--sub"
              >
                <dt>{{ controller.financialPeriodDetailLabels.eotLodgmentDue }}</dt>
                <dd class="deadline-text">
                  {{ controller.activeFinancialPeriodDetail.value.eot.proposedLodgmentDueDate }}
                  <span class="eot-period">
                    ({{ controller.activeFinancialPeriodDetail.value.eot.proposedLodgmentPeriodLabel }})
                  </span>
                </dd>
              </div>

              <div
                v-if="controller.activeFinancialPeriodDetail.value.eot.reasons"
                class="detail-row detail-row--sub detail-row--reason"
              >
                <dt>{{ controller.financialPeriodDetailLabels.eotReason }}</dt>
                <dd>{{ controller.activeFinancialPeriodDetail.value.eot.reasons }}</dd>
              </div>
            </template>
          </dl>
        </div>

        <!-- Beneficial Ownership (BO) Detail Popover -->
        <div
          v-if="controller.activeBODetail.value"
          class="ar-detail-popover bo-detail-popover"
          :style="{
            top: `${controller.activeBODetail.value.position.top}px`,
            left: `${controller.activeBODetail.value.position.left}px`,
          }"
          @mouseenter="controller.onPopoverMouseEnter()"
          @mouseleave="controller.onPopoverMouseLeave()"
        >
          <div class="popover-header">
            <h4 class="company-name">
              {{ controller.activeBODetail.value.companyName }} SDN BHD &nbsp;
              <NuxtLink
                :to="`/sdnbhds/${controller.activeBODetail.value.id}`"
                target="_blank"
              >
                <i class="fa-regular fa-arrow-up-right-from-square"></i>
              </NuxtLink>
            </h4>
            <button
              v-if="controller.isPinned.value"
              type="button"
              class="close-btn"
              aria-label="Close details"
              @click="controller.closeDetail()"
            >
              &times;
            </button>
          </div>

          <dl class="detail-list">
            <div class="detail-row">
              <dt>{{ controller.boDetailLabels.incorporatedAt }}</dt>
              <dd>{{ controller.activeBODetail.value.incorporatedAt }}</dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.boDetailLabels.lastDateToSubmit }}</dt>
              <dd class="deadline-text">{{ controller.activeBODetail.value.lastDateToSubmit }}</dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.boDetailLabels.status }}</dt>
              <dd>
                <span
                  class="status-badge"
                  :class="`status-badge--bo-${controller.activeBODetail.value.status}`"
                >
                  {{ controller.activeBODetail.value.statusLabel }}
                </span>
              </dd>
            </div>

            <div
              v-if="controller.activeBODetail.value.completedAt"
              class="detail-row"
            >
              <dt>{{ controller.boDetailLabels.completedAt }}</dt>
              <dd>{{ controller.activeBODetail.value.completedAt }}</dd>
            </div>
          </dl>
        </div>

        <div
          v-if="controller.dateContextMenu.value"
          class="detail-popover-backdrop"
          @click="controller.closeDateContextMenu()"
          @contextmenu.prevent="controller.closeDateContextMenu()"
        />

        <div
          v-if="controller.dateContextMenu.value"
          class="date-context-menu"
          :style="{
            top: `${controller.dateContextMenu.value.position.top}px`,
            left: `${controller.dateContextMenu.value.position.left}px`,
          }"
        >
          <div class="context-menu-date">
            {{ controller.dateContextMenu.value.formattedDate }}
          </div>
          <button
            type="button"
            class="context-menu-item"
            @click="controller.onAddLodgementClicked()"
          >
            <span class="plus-icon">+</span>
            <span>{{ controller.contextMenuLabels.addLodgement }}</span>
          </button>
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
  import FullCalendar from "@fullcalendar/vue3"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import { CalendarController } from "~/scripts/components/command-centres/CalendarController"

  import "@fullcalendar/vue3/skeleton.css"
  import "@fullcalendar/vue3/themes/classic/theme.css"
  import "@fullcalendar/vue3/themes/classic/palette.css"

  const controller = new CalendarController()
</script>

<style lang="scss">
  @use "~/assets/scss/components/CommandCentres/Calendar" as *;
</style>
