<template>
  <div
    id="companies-company-searchable-dropdown"
    ref="dropdownRef"
  >
    <div
      class="clickable"
      :class="{ 'list-showing': controller.isShowDropdown.value }"
      @click="controller.onIconClicked()"
      title="Back to List"
    >
      <i class="fa-solid fa-list" />
    </div>
    <Transition name="fade">
      <div
        class="company-container"
        v-if="controller.isShowDropdown.value"
      >
        <div class="search-box">
          <input
            type="text"
            class="form-control"
            v-model="controller.searchText.value"
          />
        </div>
        <div class="company-list">
          <div
            class="company-group"
            v-for="alphabet in controller.alphabetsList"
          >
            <div
              class="company-header"
              v-if="!controller.isFetchingCompanies.value"
            >
              {{ alphabet }}
            </div>
            <div
              class="company"
              v-for="(opt, i) in controller.getOptionsForAlphabet(alphabet)"
              @click="controller.onOptionClicked(opt.value as string)"
            >
              <span v-html="opt.label" />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
  import { CompanySearchableDropdownController } from "~/scripts/components/companies/CompanySearchableDropdownController"

  const props = defineProps({})

  const emit = defineEmits(["selected"])

  const dropdownRef = ref(null)

  const controller = new CompanySearchableDropdownController(props, emit)

  const handleKeyUp = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      controller.hide()
    }
  }

  const handleClickOutside = controller.handleClickOutside.bind(controller)

  onMounted(() => {
    window.addEventListener("click", handleClickOutside)
  })

  onUnmounted(() => {
    window.removeEventListener("click", handleClickOutside)
    window.removeEventListener("keyup", handleKeyUp)
  })

  watch(controller.isShowDropdown, (isVisible) => {
    if (isVisible) {
      window.addEventListener("keyup", handleKeyUp)
    } else {
      window.removeEventListener("keyup", handleKeyUp)
    }
  })

  watch(
    dropdownRef,
    (newVal) => {
      controller.setDropdownRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/CompanySearchableDropdown" as *;
</style>
