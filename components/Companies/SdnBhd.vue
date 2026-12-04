<template>
  <div class="company-sdn-bhd">
    <div
      class="logo"
      :class="{ 'no-logo': !controller.hasCompanyLogo }"
    >
      <img :src="controller.companyLogo" />
    </div>
    <div class="company-details">
      <div class="company-name">
        <div class="name">
          <NuxtLink :to="controller.link">{{ controller.company.value.getFullName() }}</NuxtLink>
        </div>
        <Transition name="fade">
          <div
            class="previous-name"
            v-if="controller.hasFormerName"
          >
            ({{ controller.company.value.formerName }})
          </div>
        </Transition>
      </div>
      <div class="other-details">
        <table>
          <tbody>
            <tr>
              <td>
                <b>{{ controller.incorporationDateLabel }}</b>
              </td>
              <td>:</td>
              <td>{{ controller.incorporationDate }}</td>
            </tr>
            <tr>
              <td>
                <b>{{ controller.registrationNumberLabel }}</b>
              </td>
              <td>:</td>
              <td>
                {{ controller.company.value.registrationNumberNew }}
                <CopyValue :value="controller.company.value.registrationNumberNew" />
                ({{ controller.company.value.registrationNumberOld }})
                <CopyValue :value="controller.company.value.registrationNumberOld" />
              </td>
            </tr>
            <tr>
              <td>
                <b>{{ controller.subscriptionLabel }}</b>
              </td>
              <td>:</td>
              <td>
                <span
                  class="subscription-status"
                  :class="controller.subscriptionStatus"
                >
                  {{ controller.subscriptionExpiryDate }}
                </span>
              </td>
            </tr>
            <tr>
              <td>
                <b>{{ controller.complianceLabel }}</b>
              </td>
              <td>:</td>
              <td>
                <div class="compliance-container">
                  <span class="compliance">
                    <span class="compliance-label">{{ controller.annualReturnComplianceLabel }}</span>
                    <span
                      class="compliance-date"
                      :class="{ loading: controller.isFetchingCompliance.value }"
                    >
                      {{ controller.currentYearAnnualReturn }}
                    </span>
                    <Transition name="fade">
                      <span
                        class="status"
                        :class="controller.annualReturnStatus"
                        v-if="!controller.isFetchingCompliance.value"
                      >
                        <i
                          class="fa-solid"
                          :class="controller.annualReturnIcon"
                        />
                      </span>
                    </Transition>
                  </span>
                  <span class="compliance">
                    <span class="compliance-label">{{ controller.fyeLabel }}</span>
                    <span
                      class="compliance-date"
                      :class="{ loading: controller.isFetchingCompliance.value }"
                    >
                      {{ controller.currentFinancialYearEnd }}
                    </span>
                  </span>
                  <span class="compliance">
                    <span class="compliance-label">{{ controller.taxFilingLabel }}</span>
                    <span
                      class="compliance-date"
                      :class="{ loading: controller.isFetchingCompliance.value }"
                    >
                      {{ controller.taxFilingDate }}
                    </span>
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <!-- <div class="name-actions">
      <div
        class="company-name-details"
        @click="controller.onCompanyClicked()"
      >
        <div class="company-name">
          <span class="name">{{ controller.company.value.getFullName() }}</span>
          <TransitionGroup name="fade">
            <span
              class="notification"
              v-if="controller.hasAnnualReturnDue"
              :title="controller.annualReturnDueYears"
            >
              <i class="fa-solid fa-bell" />
            </span>
            <span
              class="badges striked-out"
              v-if="controller.company.value.hasStrikedOut"
            >
              Striked Off
            </span>
            <span
              class="badges switched-out"
              v-if="controller.company.value.hasSwitchedOut"
            >
              Switched Out
            </span>
          </TransitionGroup>
        </div>
        <div class="details">
          <div class="registration-numbers">
            {{ controller.company.value.registrationNumberNew }} ({{ controller.company.value.registrationNumberOld }})
            <br />
            <b>{{ controller.incorporationDateLabel }}</b>
            :
            {{ controller.incorporationDate }}
            <br />
            <b>Subscription Status</b>
            :
            <span
              class="subscription-status"
              :class="controller.subscriptionStatus"
            >
              {{ controller.subscriptionExpiryDate }}
            </span>
          </div>
        </div>
      </div>
      <div class="display-detail">
        {{ controller.company.value.businessDescription.toUpperCase() }}
        <CopyValue :value="controller.company.value.businessDescription.toUpperCase()" />
      </div>
      <div class="msic-codes">
        <ul>
          <li v-for="(msicCodeAssign, id) in controller.company.value.msicCodeAssigns">
            {{ msicCodeAssign.msicCode.code }} - {{ msicCodeAssign.msicCode.descriptionEn }}
            <CopyValue :value="msicCodeAssign.msicCode.code" />
          </li>
        </ul>
      </div>
      <div class="compliance-details">
        <div class="compliance">
          <div class="label">
            {{ controller.pastAnnualReturnLabel }}
          </div>
          <div v-if="!controller.hasPastAnnualReturn">-</div>
          <ul>
            <li v-for="(annualReturn, i) in controller.pastAnnualReturn">
              {{ annualReturn.date }}
              <span
                v-if="annualReturn.isOverdue"
                class="text-danger"
                :title="'Not Paid & Overdue'"
              >
                <i class="fa-solid fa-circle-exclamation" />
              </span>
              <span
                v-if="!annualReturn.isLodged && annualReturn.isPaid"
                class="text-warning"
                :title="'Pending Lodgement'"
              >
                <i class="fa-solid fa-triangle-exclamation" />
              </span>
              <span
                v-if="annualReturn.isLodged"
                class="text-success"
                :title="'Lodged'"
              >
                <i class="fa-solid fa-check" />
              </span>
            </li>
          </ul>
        </div>
        <div class="compliance">
          <div class="label">
            {{ controller.currentAnnualReturnLabel }}
          </div>
          <div v-if="!controller.hasCurrentAnnualReturn">-</div>
          <ul>
            <li v-for="(annualReturn, i) in controller.currentAnnualReturn">
              {{ annualReturn.date }}
              <span
                v-if="annualReturn.isOverdue"
                class="text-danger"
                :title="'Not Paid & Overdue'"
              >
                <i class="fa-solid fa-circle-exclamation" />
              </span>
              <span
                v-if="!annualReturn.isLodged && annualReturn.isPaid"
                class="text-warning"
                :title="'Pending Lodgement'"
              >
                <i class="fa-solid fa-triangle-exclamation" />
              </span>
              <span
                v-if="annualReturn.isLodged"
                class="text-success"
                :title="'Lodged'"
              >
                <i class="fa-solid fa-check" />
              </span>
            </li>
          </ul>
        </div>
        <div class="compliance">
          <div class="label">
            {{ controller.futureAnnualReturnLabel }}
          </div>
          <div v-if="!controller.hasFutureAnnualReturn">-</div>
          <ul>
            <li v-for="(annualReturn, i) in controller.futureAnnualReturn">
              {{ annualReturn.date }}
              <span
                v-if="annualReturn.isOverdue"
                class="text-danger"
                :title="'Not Paid & Overdue'"
              >
                <i class="fa-solid fa-circle-exclamation" />
              </span>
              <span
                v-if="!annualReturn.isLodged && annualReturn.isPaid"
                class="text-warning"
                :title="'Pending Lodgement'"
              >
                <i class="fa-solid fa-triangle-exclamation" />
              </span>
              <span
                v-if="annualReturn.isLodged"
                class="text-success"
                :title="'Lodged'"
              >
                <i class="fa-solid fa-check" />
              </span>
            </li>
          </ul>
        </div>
      </div>
      <Tags v-bind="controller.tagsProps" />
    </div>
    <div class="open-new-tab">
      <a
        :href="controller.link"
        target="_blank"
        :title="controller.tooltip"
      >
        <i class="fa-solid fa-arrow-up-right-from-square"></i>
      </a>
    </div> -->
  </div>
</template>

<script lang="ts" setup>
  import CopyValue from "../Buttons/CopyValue.vue"
  import Tags from "../Tags/Tags.vue"
  import { SdnBhdController } from "~/scripts/components/companies/SdnBhdController"
  import { Company } from "~/scripts/models/Company"

  const props = defineProps({
    company: {
      type: Company,
      required: true,
    },
  })
  const emit = defineEmits(["selected"])

  const controller = new SdnBhdController(props.company, emit)

  watch(
    () => props.company,
    (newVal) => {
      controller.setCompany(newVal)
    },
    { deep: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/SdnBhd" as *;
</style>
