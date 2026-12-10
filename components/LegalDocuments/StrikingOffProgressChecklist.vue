<template>
  <div id="legal-documents-striking-off-progress-checklist">
    <Paper
      :paper-orientation="controller.paperOrientation"
      additional-css-class="striking-off-progress-checklist"
      :show-page-number="false"
    >
      <template #paperContent>
        <div class="checklist-header">
          <div class="company-name">
            <b v-html="controller.companyName()" />
          </div>

          <div v-if="controller.checklistRegistrationNumber">
            Company No. {{ controller.checklistRegistrationNumber }}
          </div>

          <div class="checklist-title">
            <b>Striking Off Checklist</b>
          </div>
        </div>

        <div class="checklist-content">
          <hr />

          <div class="checklist-section-title">
            <b>Documents</b>
          </div>

          <div class="checklists-container">
            <div
              v-if="props.isShowSsm4uInputs"
              class="checklist d-print-none"
              data-progress-item="striking-off-ssm4u"
              data-html2canvas-ignore="true"
              @click.stop
            >
              <div
                class="checklist-box"
                :class="{ 'is-complete': controller.isSsmForYouSaved }"
              >
                <i
                  v-if="controller.isSsmForYouSaved"
                  class="fa-solid fa-check"
                />
              </div>

              <div class="checklist-details flex-grow-1">
                <div class="checklist-item-heading">
                  <b class="checklist-item-title">SSM4U Account</b>
                </div>

                <div style="margin-top: 5px; display: flex; flex-direction: column; gap: 5px">
                  <div style="display: flex; gap: 15px">
                    <div
                      for="striking-off-ssm4u-email"
                      style="width: 75px"
                    >
                      Email
                    </div>
                    <div>:</div>
                    <input
                      id="striking-off-ssm4u-email"
                      v-model="controller.ssmForYouId.value"
                      class="form-control in-resolution"
                      style="width: 175px"
                      autocomplete="off"
                      :disabled="controller.isSavingSsmForYou.value"
                    />
                  </div>

                  <div style="display: flex; gap: 15px">
                    <div
                      for="striking-off-ssm4u-password"
                      style="width: 75px"
                    >
                      Password
                    </div>
                    <div>:</div>
                    <input
                      id="striking-off-ssm4u-password"
                      v-model="controller.ssmForYouPassword.value"
                      type="password"
                      class="form-control in-resolution"
                      style="width: 175px"
                      autocomplete="off"
                      :disabled="controller.isSavingSsmForYou.value"
                    />
                  </div>
                </div>

                <div
                  v-if="!controller.isSsmForYouSaved"
                  style="margin-top: 5px"
                >
                  <button
                    type="button"
                    class="btn btn-submit btn-sm"
                    style="min-width: 50px"
                    :disabled="!controller.isSsm4uAccountComplete || controller.isSavingSsmForYou.value"
                    @click.stop="controller.saveSsmForYou()"
                  >
                    {{ controller.isSavingSsmForYou.value ? "Saving..." : "Save" }}
                  </button>
                </div>
              </div>
            </div>

            <div
              v-else
              class="checklist d-print-none"
              data-html2canvas-ignore="true"
            >
              <div
                class="checklist-box"
                :class="{ 'is-complete': controller.isSsmForYouSaved }"
              >
                <i
                  v-if="controller.isSsmForYouSaved"
                  class="fa-solid fa-check"
                />
              </div>

              <div class="checklist-details">
                <div class="checklist-item-heading">
                  <b class="checklist-item-title">SSM4U Account</b>
                </div>

                <div>Email: {{ props.application.ssmForYouId || "—" }}</div>
                <div>Password: {{ props.application.ssmForYouPassword ? "••••••••" : "—" }}</div>
              </div>
            </div>

            <div
              v-for="item in controller.documentItems"
              :key="item.id"
              class="checklist"
              :data-progress-item="item.id"
              v-keyboard-click
              @click.stop="emit('checklistItemClicked', item.id)"
            >
              <div
                class="checklist-box"
                :class="{ 'is-complete': item.isComplete }"
              >
                <i
                  v-if="item.isComplete"
                  class="fa-solid fa-check"
                />
              </div>

              <div class="checklist-details">
                <div class="checklist-item-heading">
                  <b class="checklist-item-title">{{ item.title }}</b>

                  <span
                    v-if="item.statusLabel"
                    class="checklist-status"
                  >
                    {{ item.statusLabel }}
                  </span>
                </div>

                <div style="margin-top: 4px">
                  {{ item.description }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="props.supportingItems.length > 0"
          class="checklist-content"
        >
          <hr />

          <div class="checklist-section-title">
            <b>Additional Items</b>
          </div>

          <div class="checklists-container">
            <div
              v-for="item in props.supportingItems"
              :key="item.id"
              class="checklist"
              :data-progress-item="item.id"
              v-keyboard-click
              @click.stop="
                item.id !== 'striking-off-management-account' &&
                controller.canOpenSupportingItem(item) &&
                emit('checklistItemClicked', item.id)
              "
            >
              <div
                class="checklist-box"
                :class="{ 'is-complete': item.isComplete }"
              >
                <i
                  v-if="item.isComplete"
                  class="fa-solid fa-check"
                />
              </div>

              <div class="checklist-details">
                <div class="checklist-item-heading">
                  <b class="checklist-item-title">{{ item.title }}</b>
                </div>

                <div>{{ item.description }}</div>

                <div
                  v-if="item.id === 'striking-off-management-account'"
                  @click.stop
                  @keydown.stop
                  @keyup.stop
                >
                  <div
                    v-if="props.application.canUploadManagementAccount"
                    class="file-uploaders"
                  >
                    <FileUploaderLink
                      :key="`management-account-upload-${props.application.uploadedManagementAccounts.length}`"
                      :placeholder="controller.uploadManagementAccountPlaceholder"
                      @file-uploaded="emit('uploadManagementAccount', $event)"
                    />

                    <FileUploaderLink
                      v-for="document in props.application.uploadedManagementAccounts"
                      :key="document.id"
                      :existing-file="document.file"
                      :placeholder="controller.uploadManagementAccountPlaceholder"
                      @file-removed="emit('removeManagementAccount', document.id)"
                    />
                  </div>

                  <!--
                  <span
                    v-if="!props.application.hasUploadedManagementAccount"
                    class="clickable"
                    v-keyboard-click
                    @click.stop="emit('checklistItemClicked', item.id)"
                  >
                    {{ controller.managementAccountButtonLabel }}
                  </span>
                  -->
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="checklist-notes">
          <b>Additional Notes:</b>

          <div class="checklist-note-list">
            Complete the fields marked with an orange tag and upload the supporting documents that apply to your
            company.
          </div>

          <a
            class="ssm4u-registration-link"
            href="https://www.youtube.com/watch?v=0hM1ZKXw2uY"
            target="_blank"
            rel="noopener noreferrer"
            @click.stop
          >
            <img
              src="https://i.ytimg.com/vi/0hM1ZKXw2uY/mqdefault.jpg"
              alt=""
              width="160"
              height="90"
              loading="lazy"
            />
            <span>Register SSM4U</span>
          </a>
        </div>
      </template>
    </Paper>
  </div>
</template>

<script lang="ts" setup>
  import Paper from "@/components/Papers/Paper.vue"
  import FileUploaderLink from "@/components/FileUploaders/Link.vue"
  import type { PropType } from "vue"
  import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
  import { StrikingOffProgressChecklistController } from "~/scripts/components/legal-documents/StrikingOffProgressChecklistController"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
    application: {
      type: CompanyStrikingOffResolution,
      required: true,
    },
    isCoveringLetterInformationComplete: {
      type: Boolean,
      default: false,
    },
    isDeclarationInformationComplete: {
      type: Boolean,
      default: false,
    },
    isShowSsm4uInputs: {
      type: Boolean,
      default: false,
    },
    supportingItems: {
      type: Array as PropType<
        {
          id: string
          title: string
          description: string
          statusLabel: string
          actionLabel: string
          isComplete: boolean
        }[]
      >,
      required: true,
    },
  })

  const emit = defineEmits(["checklistItemClicked", "uploadManagementAccount", "removeManagementAccount"])

  const controller = new StrikingOffProgressChecklistController(props)
</script>

<style lang="scss">
  @use "~/assets/scss/components/LegalDocuments/StrikingOffProgressChecklist" as *;
</style>
