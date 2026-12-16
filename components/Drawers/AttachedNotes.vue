<template>
  <div id="drawers-attached-notes">
    <Teleport to="body">
      <div
        v-if="props.isShowEarTab"
        class="attached-note-pin"
        :class="{ hidden: controller.isShowing.value, 'has-notes': controller.hasNotes }"
        @click="controller.show()"
      >
        <i class="fa-regular fa-note" />
      </div>
      <div
        class="drawer drawer-attached-notes"
        :class="{ show: controller.isShowing.value }"
        @click.self="controller.hide()"
      >
        <Transition name="slide-left-leave-right">
          <div
            class="drawer-wrapper"
            v-if="controller.isShowing.value"
          >
            <div class="drawer-title">{{ controller.drawerTitle }}</div>
            <div class="drawer-content">
              <div class="message-container">
                <div
                  class="loader-container"
                  v-if="controller.isFetchingNotes.value"
                >
                  <LoaderPrepare
                    :label="controller.loaderLabel"
                    :sublabel="controller.loaderSublabel"
                  />
                </div>
                <template v-if="!controller.isFetchingNotes.value">
                  <div
                    class="messages"
                    ref="messagesRef"
                  >
                    <NoRecord
                      v-if="!controller.hasNotes"
                      :title="controller.noRecordTitle"
                      :subtitle="controller.noRecordSubtitle"
                    />
                    <div
                      class="message"
                      v-for="(note, i) in controller.adminNotes.value"
                    >
                      <div class="clickable-icons">
                        <!-- <span class="clickable-icon edit"><i class="fa-regular fa-edit" /></span> -->
                        <span
                          class="clickable-icon remove"
                          @click="controller.onRemoveClicked(note)"
                        >
                          <i class="fa-solid fa-trash-alt" />
                        </span>
                      </div>
                      <div
                        class="note"
                        v-html="note.note"
                      />
                      <div class="message-details">
                        <span>{{ note.author.name }}</span>
                        <span><i class="fa-regular fa-clock" /></span>
                        <span>{{ controller.formatNoteDate(note) }}</span>
                      </div>
                    </div>
                  </div>
                </template>
              </div>
              <div class="drawer-footer">
                <div
                  v-if="controller.hasContactCards"
                  class="contact-cards"
                >
                  <div
                    class="card"
                    v-for="(contact, i) in controller.contactCards.value"
                    @click="controller.onWhatsAppClicked(contact.user)"
                  >
                    <i class="fa-brands fa-whatsapp" />
                    &nbsp; {{ contact.user.name }} ({{ contact.role }})
                  </div>
                </div>
                <div class="new-note">
                  <textarea
                    class="form-control"
                    v-model="controller.newNote.value.note"
                    :disabled="controller.isInputFieldDisabled"
                    placeholder="Type your note here..."
                  />
                </div>
                <div class="action-buttons">
                  <button
                    class="btn btn-danger"
                    @click="controller.onCancelClicked()"
                  >
                    {{ controller.cancelLabel }}
                  </button>
                  <button
                    class="btn btn-submit"
                    :class="{ 'is-loading': controller.isAddingNewNote.value }"
                    :disabled="!controller.newNote.value.canSubmit()"
                    @click="controller.onProceedClicked()"
                  >
                    {{ controller.proceedLabel }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Teleport>
    <ConfirmToDelete
      ref="confirmToDeleteRef"
      :remove-item-name="controller.removeItemName"
      @proceed="controller.onProceedRemove()"
    />
  </div>
</template>

<script lang="ts" setup>
  import ConfirmToDelete from "../Popups/ConfirmToDelete.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import { AttachedNotesController } from "~/scripts/components/drawers/AttachedNotesController"
  import type { IPropsAttachedNotes } from "~/scripts/props/PropsAttachedNotes"

  const props = defineProps<IPropsAttachedNotes>()

  const emit = defineEmits(["added", "removed"])

  const confirmToDeleteRef = ref(null)
  const messagesRef: Ref<HTMLElement | null> = ref(null)

  const controller = new AttachedNotesController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    messagesRef,
    (newVal) => {
      controller.setMessagesRef(newVal)
    },
    { immediate: true }
  )

  watch(
    confirmToDeleteRef,
    (newVal) => {
      controller.setConfirmToDeleteRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/AttachedNotes" as *;
</style>
