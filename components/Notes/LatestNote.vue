<template>
  <div id="notes-latest-note">
    <div class="notes">
      <template v-if="controller.hasNotes">
        <div
          v-for="note in controller.latestNotes"
          class="note"
          @click="controller.onAddNoteClicked()"
        >
          <span v-html="note.note" />
        </div>
      </template>
      <div
        class="note empty"
        @click="controller.onAddNoteClicked()"
      >
        + {{ controller.addNoteLabel }}
      </div>
    </div>
    <AttachedNotes
      ref="attachedNotesRef"
      v-bind="controller.attachedNotesProps"
      @added="controller.onNoteAdded($event)"
      @removed="controller.onNoteRemoved($event)"
    />
  </div>
</template>

<script lang="ts" setup>
  import AttachedNotes from "@/components/Drawers/AttachedNotes.vue"
  import { LatestNoteController } from "~/scripts/components/notes/LatestNoteController"
  import type { IPropsLatestNote } from "~/scripts/props/PropsLatestNote"

  const props = defineProps<IPropsLatestNote>()
  const emit = defineEmits([])

  const attachedNotesRef = ref(null)

  const controller = new LatestNoteController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    attachedNotesRef,
    (newVal) => {
      controller.setAttachedNotesRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Notes/LatestNote" as *;
</style>
