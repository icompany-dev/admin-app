<template>
  <div
    class="company-sdn-bhd"
    :class="{ hide: props.isHidden }"
  >
    <div
      class="logo"
      :class="{ 'no-logo': !controller.hasCompanyLogo }"
    >
      <img :src="controller.companyLogo" />
      <span
        v-if="!props.isHidden"
        class="favourite-container"
        :class="{ selected: props.isFavourite }"
        @click="emit('starClicked')"
      >
        <i
          class="fa-star"
          :class="props.isFavourite ? 'fa-solid' : 'fa-regular'"
        />
      </span>
    </div>
    <div class="company-details">
      <div class="company-name">
        <div
          class="name-wrapper"
          :class="{ demo: props.isDemo }"
        >
          <div class="name">
            <NuxtLink :to="controller.link">{{ controller.company.value.getFullName() }}</NuxtLink>
          </div>
          <span
            v-if="props.isDemo"
            class="demo-badge"
          >
            Demo
          </span>
          <span
            v-if="!props.isFavourite"
            class="hide-container"
            :class="{ selected: props.isHidden }"
            @click="emit('hideClicked')"
          >
            <i :class="!props.isHidden ? 'fa-regular fa-eye' : 'fa-solid fa-eye-closed'" />
          </span>
          <Tags v-bind="controller.tagsProps" />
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
      <LatestNote v-bind="controller.latestNotesProps" />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import CopyValue from "../Buttons/CopyValue.vue"
  import LatestNote from "../Notes/LatestNote.vue"
  import Tags from "../Tags/Tags.vue"
  import { SdnBhdController } from "~/scripts/components/companies/SdnBhdController"
  import { Company } from "~/scripts/models/Company"

  const props = defineProps({
    company: {
      type: Company,
      required: true,
    },
    isFavourite: {
      type: Boolean,
      default: false,
    },
    isHidden: {
      type: Boolean,
      default: false,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  })
  const emit = defineEmits(["selected", "starClicked", "hideClicked"])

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
