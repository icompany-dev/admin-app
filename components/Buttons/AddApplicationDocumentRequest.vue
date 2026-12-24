<template>
  <div id="buttons-add-application-document-request">
    <div
      class="add-icon"
      @click="controller.onClick()"
    >
      <i class="fa-solid fa-circle-plus" />
    </div>
    <CreateDocumentRequest
      v-bind="props"
      ref="popupRef"
      @proceed="controller.onProceed()"
      @back="controller.onBackClicked()"
    />
  </div>
</template>

<script lang="ts" setup>
  import CreateDocumentRequest from "../Popups/CreateDocumentRequest.vue"
  import { AddApplicationDocumentRequestController } from "~/scripts/components/buttons/AddApplicationDocumentRequestController"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import type { IPropsCreateNewDocumentRequest } from "~/scripts/props/PropsCreateNewDocumentRequest"

  const props = defineProps<IPropsCreateNewDocumentRequest>()

  const emit = defineEmits(EmitMessages.POPUPS)

  const popupRef = ref(null)

  const controller = new AddApplicationDocumentRequestController(props, emit)

  watch(
    popupRef,
    (newVal) => {
      controller.setPopupRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Buttons/AddApplicationDocumentRequest" as *;
</style>
