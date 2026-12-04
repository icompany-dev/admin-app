<template>
  <div id="notes-latest-note">
  </div>
</template>

<script lang="ts" setup>
import { LatestNoteController } from '~/scripts/components/notes/LatestNoteController'

const props = defineProps({})
const emit = defineEmits([]) 

const controller = new LatestNoteController(props, emit)
</script>

<style lang="scss">
@use '~/assets/scss/components/Notes/LatestNote' as *;
</style>
