<template>
  <div id="users-all">
  </div>
</template>

<script lang="ts" setup>
import { AllController } from '~/scripts/components/users/AllController'

const props = defineProps({})
const emit = defineEmits([]) 

const controller = new AllController(props, emit)
</script>

<style lang="scss">
@use '~/assets/scss/components/Users/All' as *;
</style>
