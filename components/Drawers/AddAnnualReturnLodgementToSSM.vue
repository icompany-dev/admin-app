<template>
  <div id="drawers-add-annual-return-lodgement-to-ssm">
  </div>
</template>

<script lang="ts" setup>
import { AddAnnualReturnLodgementToSSMController } from '~/scripts/components/drawers/AddAnnualReturnLodgementToSSMController'

const props = defineProps({})
const emit = defineEmits([]) 

const controller = new AddAnnualReturnLodgementToSSMController(props, emit)
</script>

<style lang="scss">
@use '~/assets/scss/components/Drawers/AddAnnualReturnLodgementToSSM' as *;
</style>
