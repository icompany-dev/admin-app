<template>
  <div id="drawers-generate-xbrlfor-financial-statement">
  </div>
</template>

<script lang="ts" setup>
import { GenerateXBRLForFinancialStatementController } from '~/scripts/components/drawers/GenerateXBRLForFinancialStatementController'

const props = defineProps({})
const emit = defineEmits([]) 

const controller = new GenerateXBRLForFinancialStatementController(props, emit)
</script>

<style lang="scss">
@use '~/assets/scss/components/Drawers/GenerateXBRLForFinancialStatement' as *;
</style>
