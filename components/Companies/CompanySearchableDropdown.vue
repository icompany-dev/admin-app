<template>
  <div
    id="companies-company-searchable-dropdown"
    ref="dropdownRef"
  >
    <div class="icons">
      <div class="clickable">
        <Transition name="slide-left-leave-right">
          <div
            class="search-bar-container"
            v-if="controller.isShowSearchBar.value"
          >
            <input
              type="text"
              class="form-control"
              v-model="controller.searchText.value"
            />
          </div>
        </Transition>
        <i
          class="fa-solid"
          :class="controller.isShowSearchBar.value ? 'fa-xmark' : 'fa-search'"
          @click="controller.onSearchIconClicked()"
        />
      </div>
      <div
        class="clickable"
        :class="{ 'list-showing': controller.isShowDropdown.value }"
        @click="controller.onIconClicked()"
      >
        <i class="fa-solid fa-list" />
      </div>
    </div>
    <Transition name="fade">
      <div
        class="company-container"
        :class="{ 'search-recommendation': controller.isShowSearchBar.value }"
        v-if="controller.isShowCompanyList"
      >
        <div
          class="search-box"
          v-if="!controller.isShowSearchBar.value"
        >
          <input
            type="text"
            class="form-control"
            v-model="controller.searchText.value"
          />
        </div>
        <div class="company-list">
          <template v-for="alphabet in controller.alphabetsList">
            <div
              class="company-group"
              v-if="controller.getOptionsForAlphabet(alphabet).length > 0"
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
          </template>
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
