<template>
  <div
    id="mwr-allotment-of-shares"
    ref="documentRef"
  >
    <div id="resolution">
      <Paper
        v-for="page in controller.pages"
        :key="page.number"
        additional-css-class="resolution"
        :is-printable="true"
        :page-number="page.number"
        :total-pages="page.statement ? controller.pages.length : controller.totalPages()"
        :show-page-number="true"
        :show-ear-mark="true"
        ear-mark-text="MWR"
        :show-watermark="false"
        watermark-text=""
      >
        <template #paperContent>
          <div class="company-detail-head">
            <div class="company-name">{{ controller.documentCompany.getFullName() }}</div>
            <div class="company-registration-number">
              <template v-if="page.statement">
                [Company No: {{ controller.documentCompany.registrationNumberNew }} ({{
                  controller.documentCompany.registrationNumberOld
                }})]
              </template>
              <template v-else>
                Registration No: {{ controller.documentCompany.registrationNumberNew }} ({{
                  controller.documentCompany.registrationNumberOld
                }})
              </template>
            </div>
            (Incorporated in Malaysia)
            <br />
            <br />
            <div
              v-if="controller.address"
              v-html="controller.address"
            />
            <div class="refer-as-company">
              (also referred to as the “
              <b>Company</b>
              ”)
            </div>
          </div>

          <div
            v-if="page.statement"
            class="resolution-content accompanying-document"
          >
            <div class="resolution-title">
              STATEMENT ACCOMPANYING THE PROPOSED MEMBERS’ WRITTEN ORDINARY RESOLUTION FOR APPROVAL OF THE ALLOTMENT OF
              SHARES
            </div>
            <br />
            <div class="resolution-title-name">
              <b><u>Approval for Allotment of Shares</u></b>
            </div>
            <ol class="padding-zero">
              <li>
                <b>Procedure to Signify Agreement</b>
                <p>If you agree with the proposed resolution, sign in the signature space provided.</p>
              </li>
              <li>
                <b>Return Options</b>
                <p>
                  By signing, you indicate your agreement and authorise the Company Secretary to take the steps
                  necessary to give effect to the resolution.
                </p>
              </li>
              <li>
                <b>Irrevocability</b>
                <p>Once you have indicated your agreement to the written resolution, you may not revoke it.</p>
              </li>
              <li>
                <b>Lapse Date</b>
                <p>
                  If sufficient agreement has not been received by the end of the day
                  <strong>28 days from the date of circulation</strong>
                  , the resolution will lapse.
                </p>
              </li>
              <li>
                <b>Effect of the Resolution</b>
                <p>
                  The ordinary resolution requires agreement from members representing a simple majority (&gt;50%) of
                  the total voting rights.
                </p>
              </li>
            </ol>
            <p>
              <b>Date of circulation:</b>
              <br />
              {{ controller.date }}
            </p>
          </div>

          <template v-else>
            <div class="resolution-title">
              MEMBERS' WRITTEN ORDINARY RESOLUTION PURSUANT TO SECTIONS 75, 76 AND 297 OF THE COMPANIES ACT 2016
              <span v-if="page.number > 1">- Cont</span>
            </div>
            <div class="resolution-content">
              <template v-if="page.number === 1">
                <p><b>WHEREAS:</b></p>
                <ol class="mwr-recitals">
                  <li>
                    Pursuant to Section 75(1) of the Companies Act 2016 (“the Act”), the {{ controller.directors }} are
                    required to obtain prior approval of the Company by resolution before exercising their power to
                    allot shares, except as otherwise permitted under the Act.
                  </li>
                  <li>
                    Pursuant to Section 76(1) of the Act, such approval may be confined to a particular exercise of the
                    Directors’ power to allot shares or may apply generally, and may be unconditional or subject to
                    conditions.
                  </li>
                  <li>
                    The {{ controller.directors }} have proposed an allotment of new shares in the Company for the
                    purpose of
                    <b>{{ controller.purposeLabel.toLowerCase() }}</b>
                    , upon the terms and conditions set out below.
                  </li>
                </ol>
                <p><b>IT IS HEREBY RESOLVED THAT:</b></p>
                <ol class="mwr-clauses">
                  <li>
                    <p><b>SPECIFIC APPROVAL FOR ALLOTMENT OF SHARES</b></p>
                    <p>
                      Pursuant to Sections 75 and 76 of the Act, approval be and is hereby granted to the Directors to
                      exercise their power to allot and issue new shares in the Company in accordance with the following
                      particulars:
                    </p>
                    <table class="mwr-allotment-details">
                      <thead>
                        <tr>
                          <th>Particulars</th>
                          <th>Proposed Allotment</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="row in controller.particulars"
                          :key="row[0]"
                        >
                          <th scope="row">{{ row[0] }}</th>
                          <td>{{ row[1] }}</td>
                        </tr>
                        <tr>
                          <th scope="row">{{ controller.allotteeLabel }}</th>
                          <td>
                            <ol v-if="controller.allottees.length > 1">
                              <li
                                v-for="(row, index) in controller.allottees"
                                :key="index"
                              >
                                {{ row.name }}
                                <br />
                                ({{ row.type }} No. {{ row.id }})
                              </li>
                            </ol>
                            <template v-else-if="controller.allottees.length === 1">
                              {{ controller.allottees[0].name }}
                              <br />
                              ({{ controller.allottees[0].type }} No. {{ controller.allottees[0].id }})
                            </template>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <p>
                      The approval granted herein shall be confined to the proposed allotment specified above and shall
                      not constitute a general authority for any other allotment of shares.
                    </p>
                  </li>
                </ol>
              </template>
              <template v-if="page.number === 2">
                <ol
                  start="2"
                  class="mwr-clauses"
                >
                  <li>
                    <p><b>AUTHORITY TO DIRECTORS</b></p>
                    <p>
                      The Directors be and are hereby authorised to undertake all necessary actions, determine the
                      appropriate arrangements for implementing the approved allotment and execute all relevant
                      documents, subject to the terms of this Resolution, the Act{{
                        controller.documentCompany.hasConstitution ? " and the Constitution of the Company" : ""
                      }}.
                    </p>
                  </li>
                  <li>
                    <p><b>PRE-EMPTIVE RIGHTS AND OTHER REQUIREMENTS</b></p>
                    <p>
                      The proposed allotment shall be subject to compliance with the applicable pre-emptive rights of
                      existing Members under Section 85 of the Act{{
                        controller.documentCompany.hasConstitution ? ", the Constitution of the Company" : ""
                      }}, and any other applicable statutory or contractual requirements.
                    </p>
                  </li>
                  <li>
                    <p><b>VALIDITY OF APPROVAL</b></p>
                    <p>
                      This approval shall take effect on the date this Resolution is duly passed and shall remain
                      effective until the completion of the approved allotment or the expiry of twelve (12) months from
                      the date of approval, whichever occurs earlier, unless previously revoked or varied by resolution
                      of the Company.
                    </p>
                    <p>
                      Any allotment following the expiry of the approval shall only be permitted to the extent provided
                      under Section 76(5) of the Act.
                    </p>
                  </li>
                </ol>
                <hr style="border-style: dashed" />
                <p>
                  <b><u>AGREEMENT TO WRITTEN RESOLUTION</u></b>
                </p>
                <p>
                  The undersigned Member(s), being entitled to vote on the foregoing Written Ordinary Resolution, hereby
                  signify their agreement thereto pursuant to Section 306 of the Companies Act 2016.
                </p>
              </template>
            </div>
            <div
              v-if="page.number >= 2"
              class="signature-section"
            >
              <div
                v-for="(item, index) in page.signatures"
                :key="index"
                class="signature-item"
              >
                <Signature :signature-item="item" />
              </div>
            </div>
            <div
              v-if="page.number === controller.totalPages()"
              class="resolution-date"
            >
              Dated:
              <br />
              <span class="date">{{ controller.date }}</span>
            </div>
          </template>
        </template>
      </Paper>
    </div>
  </div>
</template>

<script setup lang="ts">
  import Paper from "../Papers/Paper.vue"
  import Signature from "../Signatures/Signature.vue"
  import { MwrAllotmentOfSharesController } from "~/scripts/components/resolutions/MwrAllotmentOfSharesController"

  const props = defineProps({
    application: {
      type: Object,
      required: true,
    },
    company: {
      type: Object,
      required: true,
    },
    shareholders: {
      type: Array,
      required: true,
    },
    directorCount: {
      type: Number,
      default: 0,
    },
    purpose: {
      type: String,
      default: "",
    },
  })

  const emit = defineEmits(["doneLoading"])

  const documentRef = ref<HTMLElement | null>(null)
  const controller = new MwrAllotmentOfSharesController(props)

  watch(
    () => [props.application, props.company, props.shareholders, props.directorCount, props.purpose],
    () => {
      controller.setDataFromProps(props)
    }
  )

  watch(
    documentRef,
    (value) => {
      controller.setDocumentRef(value)
    },
    { immediate: true }
  )

  onMounted(() => emit("doneLoading"))

  defineExpose({
    setPrinting: controller.setPrinting.bind(controller),
    showPage: controller.showPage.bind(controller),
    totalPages: controller.totalPages.bind(controller),
    getPdfPages: controller.getPdfPages.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Resolutions/Resolution" as *;
  @use "~/assets/scss/components/Resolutions/MwrAllotmentOfShares" as *;
</style>
