<template>
  <div
    v-if="controller.isShowAddresses"
    class="document-header-address-address-selector addresses"
    :class="{ 'no-print': controller.isAddressEmpty }"
  >
    <div
      v-if="controller.isDocumentEditable"
      class="searchable-dropdown"
      :class="{ 'menu-showing': controller.isShowAddressOptions.value }"
    >
      <div
        class="dropdown selected"
        :class="{ 'menu-showing': controller.isShowAddressOptions.value }"
        v-keyboard-click
        @click="controller.onAddressOptionClicked()"
      >
        <span
          class="selected-address"
          :class="{ placeholder: controller.isAddressEmpty }"
          v-html="controller.selectedAddress"
        />
        <i
          class="fa-solid fa-caret-down"
          :class="{ rotate: controller.isShowAddressOptions.value }"
        />
      </div>

      <div
        class="dropdown-menu"
        :class="{
          show: controller.isShowAddressOptions.value,
          'no-selection': controller.isAddressEmpty,
        }"
      >
        <div
          class="dropdown-item"
          :class="{ selected: controller.isAddressEmpty }"
          v-keyboard-click
          @click="controller.onSelectAddress('')"
        >
          (No Address Required)
        </div>

        <div
          v-for="address in controller.locationOptions"
          :key="String(address.id)"
          class="dropdown-item"
          :class="{ selected: address.isSelected }"
          v-keyboard-click
          @click="controller.onSelectAddress(address.id as string)"
        >
          <b
            v-if="address.value"
            class="text-uppercase"
          >
            {{ address.value }}
            <br />
          </b>
          <span v-html="address.label" />
        </div>
      </div>
    </div>

    <span
      v-else
      v-html="controller.selectedAddress"
    />
  </div>
</template>

<script lang="ts" setup>
  import { AddressSelectorController } from "~/scripts/components/document-header-address/AddressSelectorController"
  import type { AddressSelectorProps } from "~/scripts/components/document-header-address/AddressSelectorController"

  const props = defineProps<AddressSelectorProps>()
  const emit = defineEmits<{
    locationSelected: [locationId: string]
  }>()

  const controller = new AddressSelectorController(props, emit)

  watch(
    () => props.isDocumentEditable,
    (newVal) => {
      controller.setIsDocumentEditable(newVal)
    }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/DocumentHeaderAddress/AddressSelector" as *;
</style>
