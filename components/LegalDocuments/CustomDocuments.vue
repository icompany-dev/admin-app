<template>
  <div id="legal-documents-custom-documents">
    <div
      ref="pdfExportTarget"
      class="papers-stack"
    >
      <Paper
        v-for="(pageHtml, index) in controller.pages.value"
        :key="index"
        :paper-orientation="props.paperOrientation"
        :page-number="index + 1"
        :total-pages="controller.pages.value.length"
        :is-use-letter-head="props.isUseLetterHead"
        :is-include-logo="props.isIncludeLogo"
        :show-page-number="props.showPageNumber"
        :show-watermark="props.showWatermark"
        :watermark-text="props.watermarkText"
        :show-ear-mark="props.showEarMark"
        :ear-mark-text="props.earMarkText"
      >
        <template #paperContent>
          <div v-html="pageHtml" />
        </template>
      </Paper>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from "vue"
  import Paper from "@/components/Papers/Paper.vue"
  import { PaperOrientation } from "~/scripts/constants/Paper"
  import { CustomDocumentsController } from "~/scripts/components/legal-documents/CustomDocumentsController"

  const props = defineProps({
    content: {
      type: String,
      required: true,
    },
    paperOrientation: {
      type: String,
      default: PaperOrientation.Portrait,
    },
    isUseLetterHead: {
      type: Boolean,
      default: false,
    },
    isIncludeLogo: {
      type: Boolean,
      default: false,
    },
    showPageNumber: {
      type: Boolean,
      default: true,
    },
    showWatermark: {
      type: Boolean,
      default: false,
    },
    watermarkText: {
      type: String,
      default: "DRAFT",
    },
    showEarMark: {
      type: Boolean,
      default: false,
    },
    earMarkText: {
      type: String,
      default: "",
    },
  })

  const emit = defineEmits([])

  const pdfExportTarget = ref<HTMLElement | null>(null)
  const controller = new CustomDocumentsController(props, emit)

  // Expose download trigger if parent component calls it via template ref
  defineExpose({
    downloadPdf: (filename?: string) => controller.exportToPdf(pdfExportTarget.value, filename),
    controller,
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/LegalDocuments/CustomDocuments" as *;
</style>
