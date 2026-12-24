<template>
  <div id="drawers-add-new-shareholder"></div>
</template>

<script lang="ts" setup>
  import SendEmail from "./SendEmail.vue"
  import { AddNewShareholderController } from "~/scripts/components/drawers/AddNewShareholderController"
  import type { IPropsAddNewShareholder } from "~/scripts/props/PropsAddNewShareholder"

  const props = defineProps<IPropsAddNewShareholder>()
  const emit = defineEmits([])

  const controller = new AddNewShareholderController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/AddNewShareholder" as *;
</style>
