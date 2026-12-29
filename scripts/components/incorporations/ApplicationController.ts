import { CompanyConstants } from "~/scripts/constants/Company"
import { Error } from "~/scripts/library/Error"
import { ApplicationIncorporate } from "~/scripts/models/ApplicationIncorporate"
import { PaymentOrder } from "~/scripts/models/PaymentOrder"
import { User } from "~/scripts/models/User"
import { PropsIncorporationApplication } from "~/scripts/props/PropsIncorporationApplication"
import { StringUtil } from "~/scripts/utils/String"
import { PropsServiceApplication } from "~/scripts/props/PropsServiceApplication"
import { PropsShipApplication } from "~/scripts/props/PropsShipApplication"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import { PropsServiceApplicationNode } from "~/scripts/props/PropsServiceApplicationNode"
import { StatusConstants } from "~/scripts/constants/Status"
import { ApplicationNameReservation } from "~/scripts/models/ApplicationNameReservation"
import { ObjectUtil } from "~/scripts/utils/Object"
import { PropsNameReservationRejected } from "~/scripts/props/PropsNameReservationRejected"
import type { NameReservationRejected } from "~/scripts/types/emit-messages/NameReservationRejected"
import { NameReservationVariant } from "~/scripts/models/NameReservationVariant"
import { Toast } from "~/scripts/library/Toast"
import { Company } from "~/scripts/models/Company"
import type { CompletionOfIncorporation } from "~/scripts/types/emit-messages/CompletionOfIncorporation"
import { CorporateProfilePurchaser } from "~/scripts/library/CorporateProfilePurchaser"
import type { DirectorInvitation } from "~/scripts/models/DirectorInvitation"
import type { ShareholderInvitation } from "~/scripts/models/ShareholderInvitation"
import type { MsicCodeAssign } from "~/scripts/models/MsicCodeAssign"
import { MsicCode } from "~/scripts/models/MsicCode"
import { Filter } from "~/scripts/library/Filter"
import { SelectOption } from "~/scripts/types/SelectOption"
import { City, Country, Location, State } from "~/scripts/models/Location"
import { Form } from "~/scripts/models/Form"
import { File } from "~/scripts/models/File"
import type { RefSymbol } from "@vue/reactivity"
import { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import type { Invitation } from "~/scripts/models/Invitation"
import { PropsInvitationDetail } from "~/scripts/props/PropsInvitationDetail"
import { BusinessNameDescriptionAI } from "~/scripts/library/BusinessNameDescriptionAI"
import type { PaymentCartItem } from "~/scripts/models/PaymentCartItem"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import type { PaymentOrderItemOptional } from "~/scripts/models/PaymentOrderItemOptional"
import { PropsUserDetail } from "~/scripts/props/PropsUserDetail"
import { UserDetail } from "~/scripts/models/UserDetail"

/**
 * THINGS THEY WANT TO KNOW
 * 1. Payment (done)
 * 2. Section 201
 * 3. Names proposed (done)
 * 4. Directors (done)
 * 5. Shareholders (done)
 * 6. Upload documents for each stage
 * 7. Name rejected
 * 8. Complete incorporation
 */

export class ApplicationController {
  applicationId: Ref<string> = ref<string>("")
  application: Ref<ApplicationIncorporate> = ref<ApplicationIncorporate>(new ApplicationIncorporate())
  applicant: Ref<User> = ref<User>(new User())

  applicationNameReservation: Ref<ApplicationNameReservation> = ref<ApplicationNameReservation>(
    new ApplicationNameReservation()
  )

  paymentOrderId: Ref<string> = ref<string>("")
  paymentOrder: Ref<PaymentOrder> = ref<PaymentOrder>(new PaymentOrder())

  emitEvents: any | null = null

  uploadFilePopup: any | null = null
  nameReservedPopup: any | null = null
  nameReservedQueriedPopup: any | null = null
  nameReservationRejectedPopup: any | null = null
  completionOfIncorporationPopup: any | null = null

  selectedNameReservationForApproval: Ref<NameReservationVariant> = ref<NameReservationVariant>(
    new NameReservationVariant("", "", null, null)
  )

  language = useLanguage()

  documentRef: any | null = null
  nameApprovedRef: any | null = null

  isLoading: Ref<boolean> = ref<boolean>(false)

  isShowAdminView: Ref<boolean> = ref<boolean>(false)
  isShowCrsView: Ref<boolean> = ref<boolean>(true)

  businessNameDescriptionAI = ref<BusinessNameDescriptionAI>(new BusinessNameDescriptionAI())

  isShowSection201: Ref<boolean> = ref<boolean>(false)
  selectedDirectorInvitationFor201: Ref<DirectorInvitation | null> = ref<DirectorInvitation | null>(null)

  isShowReceipt: Ref<boolean> = ref<boolean>(false)

  isShowSection27: Ref<boolean> = ref<boolean>(false)
  selectedNameReservationApplication: Ref<string> = ref<string>("")

  isEditProposedName: Ref<boolean> = ref<boolean>(false)
  isEditingProposedName: Ref<boolean> = ref<boolean>(false)
  indexProposedNameToEdit: Ref<number> = ref<number>(0)
  newProposedName: Ref<string> = ref<string>("")

  isShowRegistration: Ref<boolean> = ref<boolean>(false)
  isShowCompletion: Ref<boolean> = ref<boolean>(false)

  isShowProposedNames: Ref<boolean> = ref<boolean>(false)
  selectedProposedName: Ref<string> = ref<string>("")

  isShowNameReservation: Ref<boolean> = ref<boolean>(false)

  isUploadingSection27: Ref<boolean> = ref<boolean>(false)
  isDownloadingSection27: Ref<boolean> = ref<boolean>(false)
  isShowSection27Actions: Ref<boolean> = ref<boolean>(false)
  isUpdatingSection27: Ref<boolean> = ref<boolean>(false)

  isUploadingRegistration: Ref<boolean> = ref<boolean>(false)
  isDownloadingRegistration: Ref<boolean> = ref<boolean>(false)
  isShowRegistrationActions: Ref<boolean> = ref<boolean>(false)
  isUpdatingRegistration: Ref<boolean> = ref<boolean>(false)

  isUploadingCompletion: Ref<boolean> = ref<boolean>(false)
  isDownloadingCompletion: Ref<boolean> = ref<boolean>(false)
  isShowCompletionActions: Ref<boolean> = ref<boolean>(false)
  isUpdatingCompletion: Ref<boolean> = ref<boolean>(false)

  selectedDocumentTarget: Ref<string> = ref<string>(DocumentTargets.TARGET_RECEIPT)

  incorporatedAt: Ref<string | null> = ref<string | null>(null)
  registrationNumberNew: Ref<string | null> = ref<string | null>(null)
  registrationNumberOld: Ref<string | null> = ref<string | null>(null)

  isEditingDescription: Ref<boolean> = ref<boolean>(false)
  isUpdatingDescription: Ref<boolean> = ref<boolean>(false)
  isEditingAddress: Ref<boolean> = ref<boolean>(false)

  selectedMsicCodeIds: Ref<string[]> = ref<string[]>([])
  searchTextsForMsicCodes: Ref<string[]> = ref<string[]>([])
  msicCodes: Ref<MsicCode[]> = ref<MsicCode[]>([])

  targetForDocumentUpload: Ref<string> = ref<string>("")

  constructor(props: PropsIncorporationApplication, emitEvents: any) {
    this.setDataFromProps(props)
    this.emitEvents = emitEvents
  }

  async setDataFromProps(props: PropsIncorporationApplication): Promise<void> {
    this.applicationId.value = props.applicationId
    await this.init()
  }

  setNameReservationRejectedPopup(nameReservationRejectedPopup: any): void {
    this.nameReservationRejectedPopup = nameReservationRejectedPopup
  }

  setNameReservedPopup(nameReservedPopup: any): void {
    this.nameReservedPopup = nameReservedPopup
  }

  setNameReservedQueriedPopup(nameReservedQueriedPopup: any): void {
    this.nameReservedQueriedPopup = nameReservedQueriedPopup
  }

  setUploadFilePopup(uploadFilePopup: any): void {
    this.uploadFilePopup = uploadFilePopup
  }

  setCompletionOfIncorporationPopup(completionOfIncorporationPopup: any): void {
    this.completionOfIncorporationPopup = completionOfIncorporationPopup
  }

  setDocumentRef(documentRef: any): void {
    this.documentRef = documentRef
  }

  setNameApprovedRef(nameApprovedRef: any): void {
    this.nameApprovedRef = nameApprovedRef
  }

  async init(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      let error = new Error()
      error.title = this.language.isMalay() ? "ID Permohonan Tiada" : "No Application ID found"
      error.message = this.language.isMalay()
        ? "Anda akan dibawa ke laman utama"
        : "You will be redirected to the main page."
      error.promptWarning()

      this.emitEvents("back")
      return
    }

    if (this.isLoading.value) {
      return
    }

    try {
      this.isLoading.value = true

      await Promise.allSettled([this.fetchApplication(), this.fetchPaymentOrder(), this.fetchMsicCodes()])

      await this.fetchApplicant()

      this.application.value.paidAt = this.paymentOrder.value.paidAt
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFetch()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchApplication(): Promise<void> {
    let repository = useApplicationIncorporateStore()
    let response = await repository.fetch(this.applicationId.value)

    if (repository.error !== null) {
      throw repository.error
    }

    this.application.value = new ApplicationIncorporate(response)

    let allNameReservationApplications = this.application.value.nameReservationApplications.map(
      (a: ApplicationNameReservation) => {
        return new ApplicationNameReservation(a)
      }
    )

    if (allNameReservationApplications.length > 0) {
      let ongoingApplication = allNameReservationApplications.find((a: ApplicationNameReservation) => {
        return a.status !== StatusConstants.OUTCOME || a.ssmResult === StatusConstants.APPROVED
      })

      this.applicationNameReservation.value = new ApplicationNameReservation(ongoingApplication)

      this.selectedProposedName.value = this.applicationNameReservation.value.name
    } else {
      this.selectedProposedName.value = this.application.value.name1.name
    }

    let directorPromises = this.application.value.directorInvitations.map((di: DirectorInvitation) => {
      return di.setUser(useUserStore())
    })

    let shareholderPromises = this.application.value.shareholderInvitations.map((si: ShareholderInvitation) => {
      return si.setUser(useUserStore())
    })

    let promises = directorPromises.concat(shareholderPromises)

    await Promise.all(promises)
  }

  async fetchPaymentOrder(): Promise<void> {
    let repository = usePaymentOrderStore()
    let response = await repository.fetchByTarget(
      CompanyConstants.TARGET_APPLICATION_INCORPORATE,
      this.applicationId.value
    )

    if (!response || repository.error !== null) {
      this.paymentOrderId.value = ""
      return
    }

    this.paymentOrder.value = new PaymentOrder(response)
    this.paymentOrderId.value = this.paymentOrder.value.id
  }

  async fetchApplicant(): Promise<void> {
    let repository = useUserStore()
    let response = await repository.fetch(this.application.value.applicantId)

    if (repository.error !== null) {
      throw repository.error
    }

    this.applicant.value = new User(response)
  }

  async fetchMsicCodes(): Promise<void> {
    let repository = useMsicCodeStore()
    let filter = new Filter()
    filter.takeAll = true
    let response = await repository.fetchAll(filter)

    this.msicCodes.value = response.data.map((d: any) => {
      return new MsicCode(d)
    })
  }

  onShowAdminViewClicked(): void {
    this.isShowAdminView.value = true
    this.isShowCrsView.value = false
  }

  onShowCrsViewClicked(): void {
    this.isShowAdminView.value = false
    this.isShowCrsView.value = true
  }

  resetAllDocumentValues(): void {
    this.isShowReceipt.value = false
    this.isShowSection27.value = false
    this.isShowNameReservation.value = false
    this.isShowRegistration.value = false
    this.isShowCompletion.value = false

    this.selectedNameReservationApplication.value = ""

    this.selectedDocumentTarget.value = DocumentTargets.TARGET_RECEIPT
  }

  async onDownloadReceipt(): Promise<void> {
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_RECEIPT

    if (!this.documentRef) {
      return
    }

    await this.documentRef.onDownloadClicked()
  }

  async onUploadDocumentClicked(targetForDocumentUpload: string): Promise<void> {
    if (!this.uploadFilePopup) {
      return
    }

    this.uploadFilePopup.show()

    this.targetForDocumentUpload.value = targetForDocumentUpload
  }

  async onDocumentUploaded(files: File[]): Promise<void> {
    try {
      if (!this.application.value.metaData) {
        this.application.value.metaData = {}
      }

      switch (this.targetForDocumentUpload.value) {
        case "superform":
          this.application.value.metaData.superform = files[0].id
          break
        case "coi":
          this.application.value.metaData.certificate_of_incorporation = files[0].id
          break
        case "notification_of_name_reservation":
          this.application.value.metaData.notification_of_name_reservation = files[0].id
          break
      }

      await this.application.value.updateMetadata(useApplicationIncorporateStore())
    } catch (e) {
      console.error(e)
    } finally {
      // do something after upload
    }
  }

  onPaymentStepClicked(): void {
    this.resetAllDocumentValues()
    this.isShowReceipt.value = true
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_RECEIPT
  }

  onEditBusinessDescriptionClicked(): void {
    this.isEditingDescription.value = true
    this.selectedMsicCodeIds.value = this.application.value.msicCodeAssigns.map((msicCodeAssign: MsicCodeAssign) => {
      return msicCodeAssign.msicCode.id
    })
  }

  onCancelEditBusinessDescriptionClicked(): void {
    this.isEditingDescription.value = false
  }

  async onSaveBusinessDescriptionClicked(): Promise<void> {
    try {
      this.isUpdatingDescription.value = true
      await this.application.value.updateBusinessDescriptionAndMsicCodes(
        this.selectedMsicCodeIds.value,
        useApplicationIncorporateStore()
      )
      this.isEditingDescription.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingDescription.value = false
    }
  }

  onMsicCodeSelected(msicCode: any, index: number): void {
    if (this.selectedMsicCodeIds.value[index]) {
      this.selectedMsicCodeIds.value[index] = msicCode
    } else {
      this.selectedMsicCodeIds.value.push(msicCode)
    }
  }

  onMsicCodeSearched(searchText: string, index: number): void {
    if (this.searchTextsForMsicCodes.value[index]) {
      this.searchTextsForMsicCodes.value[index] = searchText
    } else {
      this.searchTextsForMsicCodes.value.push(searchText)
    }
  }

  async onOpenSection201Clicked(directorInvitation: DirectorInvitation): Promise<void> {
    this.selectedDirectorInvitationFor201.value = directorInvitation
    this.isShowSection201.value = true
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_SECTION_201

    if (this.documentRef) {
      await nextTick()
      setTimeout(() => {
        this.documentRef.onExpandDocument()
      }, 500)
    }
  }

  onViewSection201Clicked(directorInvitation: DirectorInvitation): void {
    this.selectedDirectorInvitationFor201.value = directorInvitation
    this.isShowSection201.value = true
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_SECTION_201
  }

  onHideSection201(): void {
    this.isShowSection201.value = false
    this.selectedDirectorInvitationFor201.value = null
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_RECEIPT
  }

  getPropsInvitationDetail(invitation: Invitation): PropsInvitationDetail {
    return new PropsInvitationDetail(invitation.id, invitation)
  }

  // Name Reservation Step
  onNameReservationClicked(): void {
    this.resetAllDocumentValues()
    this.isShowSection27.value = true
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_INCORP_SECTION_27
  }

  onNameReservationStepClicked(name: string): void {
    this.resetAllDocumentValues()
    this.isShowSection27.value = true
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_INCORP_SECTION_27
    this.selectedNameReservationApplication.value = name
  }

  isSelectingNameReservationFor(name: string): boolean {
    return this.isShowSection27.value && this.selectedNameReservationApplication.value === name
  }

  isShowingNameReservationsOptionFor(name: string): boolean {
    return this.isShowSection27Actions.value && this.selectedNameReservationApplication.value === name
  }

  onEditProposedNameClicked(index: number): void {
    this.isEditProposedName.value = true
    this.indexProposedNameToEdit.value = index
    this.newProposedName.value = ""

    if (this.indexProposedNameToEdit.value === 0) {
      this.newProposedName.value = this.application.value.name1?.name ?? ""
    } else if (this.indexProposedNameToEdit.value === 1) {
      this.newProposedName.value = this.application.value.name2?.name ?? ""
    } else if (this.indexProposedNameToEdit.value === 1) {
      this.newProposedName.value = this.application.value.name3?.name ?? ""
    }
  }

  onCancelEditProposedNameClicked(): void {
    this.isEditProposedName.value = false
  }

  isEditProposedNameAt(index: number): boolean {
    return this.isEditProposedName.value && this.indexProposedNameToEdit.value === index
  }

  isEditingProposedNameAt(index: number): boolean {
    return this.isEditingProposedName.value && this.indexProposedNameToEdit.value === index
  }

  async onSaveEditProposedName(): Promise<void> {
    if (!this.isEditProposedName.value || this.isEditingProposedName.value) {
      return
    }

    try {
      this.isEditingProposedName.value = true

      let data = {}
      if (this.indexProposedNameToEdit.value === 0) {
        data = {
          name_1: this.newProposedName.value,
        }
      } else if (this.indexProposedNameToEdit.value === 1) {
        data = {
          name_2: this.newProposedName.value,
        }
      } else if (this.indexProposedNameToEdit.value === 1) {
        data = {
          name_2: this.newProposedName.value,
        }
      }

      let repository = useApplicationIncorporateStore()
      let response = await repository.update(this.applicationId.value, data)

      this.application.value = new ApplicationIncorporate(response)

      let toastTitle = this.language.isMalay() ? "Nama yang dicadangkan" : "Proposed name is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      //
    } finally {
      this.isEditingProposedName.value = false
      this.isEditProposedName.value = false
    }
  }

  onProposedNamesClicked(): void {
    this.isShowProposedNames.value = !this.isShowProposedNames.value
  }

  hasAnyOngoingApplicationForNameReservations(): boolean {
    return this.nameReservations.some((nr: ApplicationNameReservation) => {
      return nr.status !== "outcome"
    })
  }

  canSelectForNameReservation(name: string): boolean {
    let nameReservationApplication = this.nameReservations.find((nr: ApplicationNameReservation) => {
      return nr.name === name
    })

    if (!nameReservationApplication) {
      return !this.hasAnyOngoingApplicationForNameReservations()
    }

    return nameReservationApplication.status !== "outcome"
  }

  onProposedNamesSelected(name: string): void {
    this.isShowProposedNames.value = false
    this.selectedProposedName.value = name
  }

  async onRunAskSairaForNameDescription(name: string): Promise<void> {
    if (
      this.businessNameDescriptionAI.value.isProcessing ||
      StringUtil.isNullOrEmpty(name) ||
      !this.application.value
    ) {
      return
    }

    this.businessNameDescriptionAI.value.resetValues()
    this.businessNameDescriptionAI.value.askGemini(name, this.application.value.businessDescription)

    this.checkAIStatus()
  }

  checkAIStatus(): void {
    if (this.businessNameDescriptionAI.value.isProcessing) {
      setTimeout(() => {
        this.checkAIStatus()
      }, 500)
      return
    }
  }

  onShowSection27ActionClicked(): void {
    this.isShowSection27Actions.value = !this.isShowSection27Actions.value
  }

  async onDownloadSection27Clicked(): Promise<void> {
    if (!this.isSection27Uploaded || this.isDownloadingSection27.value) {
      return
    }

    try {
      this.isDownloadingSection27.value = true
      let repository = useFileStore()
      let fileId = this.application.value.metaData?.notification_of_name_reservation ?? ""
      let fileResponse = await repository.fetch(fileId)
      let file = new File(fileResponse)

      if (StringUtil.isNullOrEmpty(file.url)) {
        let error = new Error()
        error.title = this.language.isMalay() ? "Tiada fail untuk dimuat turun." : "There is no file to download."
        error.message = this.language.isMalay()
          ? "Sila muat naik dokumen untuk disimpan."
          : "Please upload the document first."
        throw error
      }

      let url = file.url
      const response = await fetch(url)
      if (!response.ok) {
        throw "Unable to fetch PDF document from source."
      }
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", file.name)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch {
      let error = new Error()
      error.setForFetch()
      error.handle()
    } finally {
      this.isDownloadingSection27.value = false
    }
  }

  async onSubmitNameReservation(nameOption: string): Promise<void> {
    this.isShowSection27Actions.value = false

    if (this.isUpdatingSection27.value || !this.application.value) {
      return
    }

    this.selectedProposedName.value = nameOption

    try {
      this.applicationNameReservation.value = new ApplicationNameReservation()
      this.applicationNameReservation.value.applicationIncorporateId = this.application.value.id
      this.applicationNameReservation.value.name = nameOption
        .replace("SDN BHD", "")
        .replace("sdn bhd", "")
        .replace("SDN. BHD.", "")
        .replace("sdn. bhd.", "")
      this.applicationNameReservation.value.nameType = "sdnbhd"
      this.applicationNameReservation.value.status = "paid"

      if (this.nameReservedPopup) {
        this.nameReservedPopup.show()
      } else {
        throw ""
      }
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      //
    }
  }

  async onProceedSubmitNameReservation(data: ApplicationNameReservation): Promise<void> {
    try {
      this.isUpdatingSection27.value = true

      this.applicationNameReservation.value.clone(data)
      if (StringUtil.isNullOrEmpty(this.applicationNameReservation.value.submittedAt)) {
        let dayjs = useDayjs()
        this.applicationNameReservation.value.submittedAt = dayjs().format("YYYY-MM-DD HH:mm:ss")
      }

      await this.applicationNameReservation.value.create(useApplicationNameReservationStore())

      this.application.value.nameReservationApplications.push(this.applicationNameReservation.value)

      await this.fetchApplication()

      let toastTitle = this.language.isMalay()
        ? "Tindakan anda telah berjaya direkod."
        : "Your action has been recorded successfully"
      let toastMessage = this.language.isMalay()
        ? "Pemohon akan diberitahu melalui emel dan WhatsApp."
        : "The applicant will be informed via Email and WhatsApp."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingSection27.value = false
      this.applicationNameReservation.value = new ApplicationNameReservation()
    }
  }

  async onQueryNameReservation(): Promise<void> {
    this.isShowSection27Actions.value = false

    try {
      if (!this.nameReservedQueriedPopup) {
        throw ""
      }

      if (this.latestSection27Application) {
        this.applicationNameReservation.value = new ApplicationNameReservation(this.latestSection27Application)
      }

      this.nameReservedQueriedPopup.show()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    }
  }

  async onProceedQueryNameReservation(data: ApplicationNameReservation): Promise<void> {
    try {
      this.isUpdatingSection27.value = true

      this.applicationNameReservation.value.clone(data)

      await this.applicationNameReservation.value.queried(useApplicationNameReservationStore())

      let matchedApplication = this.application.value.nameReservationApplications.find(
        (anr: ApplicationNameReservation) => {
          return anr.id === this.applicationNameReservation.value.id
        }
      )
      if (matchedApplication) {
        matchedApplication.clone(this.applicationNameReservation.value)
      }

      await this.fetchApplication()

      let toastTitle = this.language.isMalay()
        ? "Tindakan anda telah berjaya direkod."
        : "Your action has been recorded successfully"
      let toastMessage = this.language.isMalay()
        ? "Pemohon akan diberitahu melalui emel dan WhatsApp."
        : "The applicant will be informed via Email and WhatsApp."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingSection27.value = false
      this.applicationNameReservation.value = new ApplicationNameReservation()
    }
  }

  async onResubmitNameReservation(): Promise<void> {
    this.isShowSection27Actions.value = false

    if (this.isUpdatingSection27.value || !this.application.value || !this.latestSection27Application) {
      return
    }

    try {
      this.applicationNameReservation.value = new ApplicationNameReservation(this.latestSection27Application)

      if (!StringUtil.isNullOrEmpty(this.applicationNameReservation.value.id)) {
        await this.applicationNameReservation.value.resubmitted(useApplicationNameReservationStore())

        this.application.value.nameReservationApplications.forEach((nr: ApplicationNameReservation) => {
          if (nr.id !== this.applicationNameReservation.value.id) {
            return
          }

          nr.clone(this.applicationNameReservation.value)
        })
      }

      let toastTitle = this.language.isMalay() ? "Maklumat telah dikemaskini." : "Your changes have been recorded."
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      //
    }
  }

  async onNameReservationRejectedClicked(): Promise<void> {
    this.isShowSection27Actions.value = false

    this.applicationNameReservation.value = new ApplicationNameReservation(this.latestSection27Application)

    if (this.nameReservationRejectedPopup) {
      this.nameReservationRejectedPopup.show()
    }
  }

  async onProceedNameReservationRejected(details: NameReservationRejected): Promise<void> {
    let application = this.latestSection27Application
    if (!application || this.isUpdatingSection27.value) {
      return
    }

    application.resultAt = details.dateRejected
    application.ssmRemarksEn = details.reason
    application.ssmRemarksBm = details.reason

    try {
      this.isUpdatingSection27.value = true
      await application.reject(details.actionToBeTaken, useApplicationNameReservationStore())
      await this.fetchApplication()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingSection27.value = false
    }
  }

  async onApproveNameReservation(): Promise<void> {
    this.isShowSection27Actions.value = false

    if (this.isUpdatingSection27.value) {
      return
    }

    if (this.latestSection27Application) {
      let application = this.latestSection27Application

      this.isUpdatingSection27.value = true

      this.selectedNameReservationForApproval.value = new NameReservationVariant(
        application.name,
        application.nameType,
        application.nameDescription,
        application.supportingDocumentId
      )
    } else {
      this.selectedNameReservationForApproval.value = new NameReservationVariant("", "sdnbhd", null, null)
    }

    await nextTick()

    if (this.nameApprovedRef) {
      this.nameApprovedRef.show()
      return
    }
  }

  async onProceedApproveReservation(nameReservation: NameReservationVariant): Promise<void> {
    try {
      this.isUpdatingSection27.value = true

      this.application.value.nameSelected = nameReservation

      if (this.latestSection27Application) {
        let application = this.latestSection27Application

        application.name = nameReservation.name
        let data = {
          name: application.name,
        }

        let repository = useApplicationNameReservationStore()
        await repository.update(application.id, data)
        await application.approve(useApplicationNameReservationStore())
      } else {
        let data = {
          name_selected: nameReservation.name,
          name_type_selected: nameReservation.nameType,
        }

        let repository = useApplicationIncorporateStore()
        await repository.update(this.application.value.id, data)
      }

      await this.fetchApplication()

      let toastTitle = this.language.isMalay()
        ? "Cadangan nama yang diluluskan telah direkod."
        : "The Approved Proposed Name is recorded."
      let toastMessage = this.language.isMalay()
        ? "Pemohon akan diberitahu melalui emel dan WhatsApp."
        : "The applicant will be informed via Email and WhatsApp."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingSection27.value = false

      this.selectedNameReservationForApproval.value = new NameReservationVariant("", "", null, null)
    }
  }

  hasNameReservationApplication(): boolean {
    return this.nameReservations.length > 0
  }

  hasReservedName(name: string): boolean {
    return this.section27Applications.some((nr: ApplicationNameReservation) => {
      return nr.name === name
    })
  }

  nameReservationFor(name: string): ApplicationNameReservation {
    return (
      this.section27Applications.find((nr: ApplicationNameReservation) => {
        return nr.name === name
      }) ?? new ApplicationNameReservation()
    )
  }

  nameReservationSubmittedAt(name: string): string {
    let nameReservation = this.nameReservationFor(name)
    if (StringUtil.isNullOrEmpty(nameReservation.id)) {
      return ""
    }

    let time = useLocalTime()
    return time.formatDateOnlyFull(nameReservation.submittedAt)
  }

  isNameReservationQueried(name: string): boolean {
    let nameReservation = this.nameReservationFor(name)
    if (StringUtil.isNullOrEmpty(nameReservation.id)) {
      return false
    }

    return (
      !StringUtil.isNullOrEmpty(nameReservation.ssmQueryBm) || !StringUtil.isNullOrEmpty(nameReservation.ssmQueryEn)
    )
  }

  nameReservationQueryDetails(name: string): string {
    let nameReservation = this.nameReservationFor(name)
    if (StringUtil.isNullOrEmpty(nameReservation.id)) {
      return ""
    }

    return nameReservation.ssmQueryEn
  }

  nameReservationResubmittedAt(name: string): string {
    let nameReservation = this.nameReservationFor(name)
    if (StringUtil.isNullOrEmpty(nameReservation.id)) {
      return ""
    }

    let time = useLocalTime()
    return time.formatDateOnlyFull(nameReservation.resubmittedAt)
  }

  nameReservationResultAt(name: string): string {
    let nameReservation = this.nameReservationFor(name)
    if (StringUtil.isNullOrEmpty(nameReservation.resultAt)) {
      return ""
    }

    let time = useLocalTime()
    return time.formatDateOnlyFull(nameReservation.resultAt)
  }

  getResultDateLabel(name: string): string {
    let nameReservation = this.nameReservationFor(name)
    if (StringUtil.isNullOrEmpty(nameReservation.id)) {
      return "Approved"
    }

    return nameReservation.ssmResult === "rejected" ? "Rejected" : "Approved"
  }

  onNameReservationDetailStepClicked(): void {
    this.resetAllDocumentValues()
    this.isShowNameReservation.value = true

    this.selectedDocumentTarget.value = DocumentTargets.TARGET_INCORP_SECTION_27
  }

  // Registration Incorporation
  onRegistrationOfIncorporationClicked(): void {
    this.resetAllDocumentValues()
    this.isShowRegistration.value = true

    this.selectedDocumentTarget.value = DocumentTargets.TARGET_SECTION_236 // update the document target
  }

  onIncorporationApproved(): void {
    this.isShowRegistrationActions.value = false
    /**
     * Items at this step:
     * 1. Incorporation Date
     * 2. Confirmation on the Company Details
     * 3. Documents relating to the company - COI, Superform, Appointment of First Cosec (At this step?)
     * */
    if (this.completionOfIncorporationPopup) {
      this.completionOfIncorporationPopup.show()
    }
  }

  async onProceedIncorporationApproved(data: CompletionOfIncorporation): Promise<void> {
    // save the data
    try {
      this.isUpdatingRegistration.value = true

      if (!this.application.value.metaData) {
        this.application.value.metaData = {}
      }

      this.application.value.metaData.company_data = data
      await this.application.value.updateMetadata(useApplicationIncorporateStore())

      let toastTitle = this.language.isMalay()
        ? "Maklumat baharu telah dikemaskini."
        : "Your changes have been recorded."
      let toastMessage = this.language.isMalay()
        ? "Teruskan dengan Seksyen 236(3)."
        : "Proceed with generation of Section 236(3)."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      console.log(e)
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingRegistration.value = false
    }
  }

  async onDownloadSuperformClicked(): Promise<void> {
    if (
      !this.application.value.metaData?.superform ||
      StringUtil.isNullOrEmpty(this.application.value.metaData.superform)
    ) {
      return
    }

    let repository = useFileStore()
    let response = await repository.fetch(this.application.value.metaData.superform)
    let file = new File(response)

    window.open(file.url, "_blank")
  }

  onShowRegistrationActionsClicked(): void {
    this.isShowRegistrationActions.value = !this.isShowRegistrationActions.value
  }

  // completion of incorporation
  onCompletionOfIncorporationClicked(): void {
    this.resetAllDocumentValues()
    this.isShowCompletion.value = true

    this.selectedDocumentTarget.value = DocumentTargets.TARGET_SECTION_236 // update the document target
  }

  onShowCompletionActionsClicked(): void {
    this.isShowCompletionActions.value = !this.isShowCompletionActions.value
  }

  async onDownloadCOIClicked(): Promise<void> {
    if (
      !this.application.value.metaData?.certificate_of_incorporation ||
      StringUtil.isNullOrEmpty(this.application.value.metaData.certificate_of_incorporation)
    ) {
      return
    }

    let repository = useFileStore()
    let response = await repository.fetch(this.application.value.metaData.certificate_of_incorporation)
    let file = new File(response)

    window.open(file.url, "_blank")
  }

  async onCompleteIncorporation(): Promise<void> {
    this.isShowCompletionActions.value = false
    try {
      this.isUpdatingCompletion.value = true

      let repository = useApplicationIncorporateStore()
      this.application.value.status = StatusConstants.APPROVED
      let data = {
        status: StatusConstants.APPROVED,
      }
      await repository.update(this.application.value.id, data)
      let response = await this.application.value.notifyApproved(repository)

      if (!response) {
        let error = new Error()
        error.setForCUD()
        throw error
      } else {
        let toastTitle = this.language.isMalay()
          ? "Promoter telah diberitahu melalui emel dan WhatsApp."
          : "Promoter has been informed via Email and WhatsApp."
        let toastMessage = this.language.isMalay()
          ? "Sila tunggu sementara kami masukkan butiran Sdn Bhd Baharu."
          : "Please wait while we initialize details of the New Sdn Bhd."
        let toast = new Toast(toastTitle, toastMessage)
        toast.success()
      }

      let companyToConvert = new Company(this.companyToConvert)
      await companyToConvert.create(useCompanyStore())

      let dayjs = useDayjs()
      let formsToAdd: Form[] = []
      // Corporate Profile
      if (
        this.application.value.metaData?.corporate_profile &&
        !StringUtil.isNullOrEmpty(this.application.value.metaData.corporate_profile.file_id)
      ) {
        let corporateProfileForm = new Form()
        corporateProfileForm.companyId = companyToConvert.id
        corporateProfileForm.type = "business_detail"
        corporateProfileForm.fileId = this.application.value.metaData.corporate_profile.file_id
        corporateProfileForm.documentDate = dayjs(companyToConvert.incorporatedAt).format("YYYY-MM-DD")
        corporateProfileForm.status = "active"
        corporateProfileForm.noOfPages = 5 // default
        formsToAdd.push(corporateProfileForm)
      }

      // Section 236
      if (
        this.application.value.metaData?.section236 &&
        !StringUtil.isNullOrEmpty(this.application.value.metaData.section236)
      ) {
        let section236Form = new Form()
        section236Form.companyId = companyToConvert.id
        section236Form.type = "business_detail"
        section236Form.fileId = this.application.value.metaData.section236
        section236Form.documentDate = dayjs(companyToConvert.incorporatedAt).format("YYYY-MM-DD")
        section236Form.status = "active"
        section236Form.noOfPages = 1
        formsToAdd.push(section236Form)
      }

      // Section 201
      if (
        this.application.value.metaData?.section201 &&
        Array.isArray(this.application.value.metaData.section201) &&
        this.application.value.metaData.section201.length > 0
      ) {
        this.application.value.metaData.section201.forEach((section201: any) => {
          let section201Form = new Form()
          section201Form.companyId = companyToConvert.id
          section201Form.type = "business_detail"
          section201Form.fileId = section201.fileId
          section201Form.documentDate = dayjs(companyToConvert.incorporatedAt).format("YYYY-MM-DD")
          section201Form.status = "active"
          section201Form.noOfPages = 1
          formsToAdd.push(section201Form)
        })
      }

      // Section 14 / Superform
      if (
        this.application.value.metaData?.superform &&
        !StringUtil.isNullOrEmpty(this.application.value.metaData.superform)
      ) {
        let superformForm = new Form()
        superformForm.companyId = companyToConvert.id
        superformForm.type = "business_detail"
        superformForm.fileId = this.application.value.metaData.superform
        superformForm.documentDate = dayjs(companyToConvert.incorporatedAt).format("YYYY-MM-DD")
        superformForm.status = "active"
        superformForm.noOfPages = 5 // default
        formsToAdd.push(superformForm)
      }

      // COI
      if (
        this.application.value.metaData?.certificate_of_incorporation &&
        !StringUtil.isNullOrEmpty(this.application.value.metaData.certificate_of_incorporation)
      ) {
        let coiForm = new Form()
        coiForm.companyId = companyToConvert.id
        coiForm.type = "business_detail"
        coiForm.fileId = this.application.value.metaData.certificate_of_incorporation
        coiForm.documentDate = dayjs(companyToConvert.incorporatedAt).format("YYYY-MM-DD")
        coiForm.status = "active"
        coiForm.noOfPages = 1
        formsToAdd.push(coiForm)
      }

      // Section 27
      if (
        this.application.value.metaData?.notification_of_name_reservation &&
        !StringUtil.isNullOrEmpty(this.application.value.metaData.notification_of_name_reservation)
      ) {
        let section27Form = new Form()
        section27Form.companyId = companyToConvert.id
        section27Form.type = "business_detail"
        section27Form.fileId = this.application.value.metaData.notification_of_name_reservation
        section27Form.documentDate = dayjs(companyToConvert.incorporatedAt).format("YYYY-MM-DD")
        section27Form.status = "active"
        section27Form.noOfPages = 1
        formsToAdd.push(section27Form)
      }

      let promises = formsToAdd.map((form: Form) => {
        return form.create(useFormStore())
      })

      await Promise.allSettled(promises)

      let toastTitle = this.language.isMalay() ? "Sdn Bhd Baharu telah ditambah." : "New Sdn Bhd successfully created."
      let toastMessage = this.language.isMalay()
        ? "Anda akan dihantar ke muka Sdn Bhd."
        : "You will be redirected to the Sdn Bhd page."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      let router = useRouter()
      router.push({ path: `/sdnbhds/${companyToConvert.id}` })
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingCompletion.value = false
    }
  }

  async onIncorporationCompleted(): Promise<void> {
    if (this.isUpdatingCompletion.value) {
      return
    }

    try {
      this.isUpdatingCompletion.value = true

      let repository = useApplicationIncorporateStore()
      this.application.value.status = StatusConstants.APPROVED
      let data = {
        status: StatusConstants.APPROVED,
      }
      await repository.update(this.application.value.id, data)
      let response = await this.application.value.notifyApproved(repository)

      if (!response) {
        let error = new Error()
        error.setForCUD()
        throw error
      } else {
        let toastTitle = this.language.isMalay() ? "Rekod telah dikemaskini." : "Your changes have been recorded!"
        let toastMessage = this.language.isMalay()
          ? "Promoter telah diberitahu melalui emel dan WhatsApp."
          : "Promoter has been informed via Email and WhatsApp."
        let toast = new Toast(toastTitle, toastMessage)
        toast.success()
      }
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingCompletion.value = false
    }
  }

  onSection236Clicked(): void {
    this.isShowRegistrationActions.value = false
    this.selectedDocumentTarget.value = DocumentTargets.TARGET_SECTION_236
  }

  async onGenerate236Clicked(): Promise<void> {
    this.onSection236Clicked()
    try {
      this.isUpdatingRegistration.value = true

      await nextTick()
      if (!this.documentRef) {
        let error = new Error()
        error.setForDocumentDownload()
        throw error
      }

      let uploadedFileId = await this.documentRef.onGenerateClicked()
      if (!uploadedFileId) {
        this.isUpdatingRegistration.value = false
        return
      }

      await this.documentRef.onDownloadClicked()

      if (this.application.value.metaData === null) {
        this.application.value.metaData = {}
      }

      this.application.value.metaData.section236 = uploadedFileId
      await this.application.value.updateMetadata(useApplicationIncorporateStore())

      let toastTitle = this.language.isMalay()
        ? "Seksyen 236(3) telah direkodkan bagi Permohonan ini."
        : "Section 236(3) has been generated for this Application."
      let toastMessage = this.language.isMalay()
        ? "Salinan telah dimuat turun untuk rekod anda."
        : "A copy has been downloaded for your record."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      console.error(e) // check what is the issue
    } finally {
      this.isUpdatingRegistration.value = false
    }
  }

  async onPurchaseCorporateProfile(): Promise<void> {
    this.isShowRegistrationActions.value = false

    try {
      this.isUpdatingRegistration.value = true

      let corporateProfilePurchaser = new CorporateProfilePurchaser()
      corporateProfilePurchaser.isUploadFile = true
      corporateProfilePurchaser.setRegistrationNumberNew(this.companyToConvert.registrationNumberNew)
      corporateProfilePurchaser.setRegistrationNumberOld(this.companyToConvert.registrationNumberOld)

      await corporateProfilePurchaser.purchase()

      if (!this.application.value.metaData) {
        this.application.value.metaData = {}
      }

      this.application.value.metaData.corporate_profile = {
        json: corporateProfilePurchaser.jsonData,
        file_id: corporateProfilePurchaser.uploadedFileId,
      }
      await this.application.value.updateMetadata(useApplicationIncorporateStore())

      let toastTitle = this.language.isMalay()
        ? "Profil Korporat SSM telah dibeli bagi Permohonan ini."
        : "SSM Corporate Profile has been purchased for this Application."
      let toastMessage = this.language.isMalay()
        ? "Salinan telah dimuat turun untuk rekod anda."
        : "A copy has been downloaded for your record."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForPurchaseFail("SSM Corporate Profile", "Profil Korporat SSM")
        error.handle()
      }
    } finally {
      this.isUpdatingRegistration.value = false
    }
  }

  async onDownloadCorporateProfile(): Promise<void> {
    if (!this.hasPurchasedCorporateProfile) {
      return
    }

    let fileId = this.application.value.metaData?.corporate_profile?.file_id
    let repository = useFileStore()
    let response = await repository.fetch(fileId)

    if (repository.error !== null) {
      let error = new Error()
      error.setForFetch()
      error.handle()
      return
    }

    let file = new File(response)
    if (!file.url) {
      return
    }
    window.open(file.url, "_blank")
  }

  async generatedSection201For(directorInvitation: DirectorInvitation): Promise<void> {
    // get the document ref, upload the document, and update the application metadata
    this.onViewSection201Clicked(directorInvitation)
    try {
      await nextTick()
      if (!this.documentRef) {
        let error = new Error()
        error.setForDocumentDownload()
        throw error
      }

      let uploadedFileId = await this.documentRef.onGenerateClicked()
      if (!uploadedFileId) {
        this.isUpdatingRegistration.value = false
        return
      }

      await this.documentRef.onDownloadClicked()

      if (!this.application.value.metaData) {
        this.application.value.metaData = {}
      }

      if (!this.application.value.metaData.section201) {
        this.application.value.metaData.section201 = []
      }

      this.application.value.metaData.section201.push({
        directorInvitationId: directorInvitation.id,
        fileId: uploadedFileId,
      })

      await this.application.value.updateMetadata(useApplicationIncorporateStore())

      let toastTitle = this.language.isMalay()
        ? `Pengisytiharan bawah Seksyen 201 telah direkodkan bagi ${directorInvitation.name}.`
        : `Declaration under Section 201 has been generated for ${directorInvitation.name}.`
      let toastMessage = this.language.isMalay()
        ? "Salinan telah dimuat turun untuk rekod anda."
        : "A copy has been downloaded for your record."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      console.error(e) // check what is the issue
    } finally {
      //
    }
  }

  hasGeneratedSection201For(directorInvitation: DirectorInvitation): boolean {
    if (!this.application.value || !this.application.value.metaData || !this.application.value.metaData.section201) {
      return false
    }

    return this.application.value.metaData.section201.some((d: any) => {
      return d.directorInvitationId === directorInvitation.id
    })
  }

  // getters
  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Permohonan" : "Application"
  }

  get serviceName(): string {
    let name = ""
    if (!StringUtil.isNullOrEmpty(this.application.value.nameSelected?.name ?? "")) {
      name = this.application.value.nameSelected?.name ?? "-"
      name = name.toUpperCase()

      name = `${name.toUpperCase()} <i class='fa-solid fa-circle-check check-icon' title='Name Approved'></i>`
    } else {
      let application = this.latestSection27Application
      if (application) {
        name = application.name
      } else {
        name = this.application.value.name1?.name ?? ""
      }

      name = `${name.toUpperCase()} <small>(${this.language.isMalay() ? "Dicadang" : "Proposed"})</small>`
    }

    return this.language.isMalay() ? `Pemerbadanan Sdn Bhd Baharu: ${name}` : `Incorporation of New Sdn Bhd: ${name}`
  }

  get adminViewLabel(): string {
    return this.language.isMalay() ? "Admin View" : "Admin View"
  }

  get crsViewLabel(): string {
    return this.language.isMalay() ? "CRS View" : "CRS View"
  }

  get showCrsViewLabel(): string {
    if (this.isShowCrsView.value) {
      return this.language.isMalay() ? "Sedang Menunjuk Butiran untuk Sistem CRS" : "Showing Details for CRS System"
    }

    return this.language.isMalay() ? "Tunjuk Butiran untuk Sistem CRS" : "Show Details for CRS System"
  }

  get viewSection201Label(): string {
    return this.language.isMalay() ? "Pengisytiharan bawah Seksyen 201" : "Declaration under Section 201"
  }

  get isNameApproved(): boolean {
    return this.application.value.nameSelected !== null
  }

  get otherProposedNameLabel(): string {
    return this.language.isMalay() ? "Cadangan Nama Lain" : "Other Proposed Names"
  }

  get otherProposedName(): string {
    let names = [
      this.application.value.name1.name,
      this.application.value.name2?.name ?? "",
      this.application.value.name3?.name ?? "",
    ]

    let filteredNames = names.filter((s: string) => {
      if (StringUtil.isNullOrEmpty(s)) {
        return false
      }
      return (
        !(this.application.value.nameSelected && this.application.value.nameSelected.name === s) ||
        !this.application.value.nameSelected
      )
    })

    if (filteredNames.length <= 0) {
      return this.language.isMalay() ? "Tiada" : "None"
    }

    return StringUtil.oxfordJoin("&", filteredNames)
  }

  get applicantLabel(): string {
    return this.language.isMalay() ? "Butiran Promoter" : "Details of Promoter"
  }

  get applicantName(): string {
    return this.applicant.value.name
  }

  get applicantEmail(): string {
    return this.applicant.value.email
  }

  get applicantPhone(): string {
    return this.applicant.value.phone
  }

  get applicantAddress(): string {
    if (!this.applicant.value.detail) {
      return ""
    }

    return this.applicant.value.detail.location?.getMultilineAddress() ?? ""
  }

  get applicantOneLineAddress(): string {
    if (!this.applicant.value.detail) {
      return ""
    }

    return this.applicant.value.detail.location?.getOnelineAddress() ?? ""
  }

  get applicantIdentificationType(): string {
    let type = "MyKad"

    if (this.applicant.value.detail) {
      type = this.applicant.value.detail.identificationType === "passport" ? "Passport" : "MyKad"
    }

    return this.language.isMalay() ? `No. ${type}` : `${type} No.`
  }

  get applicantIdentification(): string {
    return this.applicant.value.detail?.identification ?? "-"
  }

  get directorLabel(): string {
    return this.language.isMalay() ? "Butiran Pengarah yang Dilantik" : "Details of Elected Directors"
  }

  get directorDetails(): DirectorInvitation[] {
    return this.application.value.directorInvitations
  }

  get shareholderLabel(): string {
    return this.language.isMalay() ? "Butiran Pemegang Saham yang Dinama" : "Details of Nominated Shareholders"
  }

  get shareholderDetails(): ShareholderInvitation[] {
    return this.application.value.shareholderInvitations
  }

  get serviceApplicationProps(): PropsServiceApplication {
    let props = new PropsServiceApplication(this.serviceName, true, this.isShowReceipt.value)

    props.application = this.application.value

    return props
  }

  get totalSharesLabel(): string {
    return this.language.isMalay() ? "Jumlah Saham" : "Total Shares"
  }

  get businessNatureLabel(): string {
    return this.language.isMalay() ? "Perihal Perniagaan" : "Nature of Business"
  }

  get msicCodeLabel(): string {
    return this.language.isMalay() ? "Kod MSIC" : "MSIC Codes"
  }

  get msicCodesList(): string[] {
    return this.application.value.msicCodeAssigns.map((msic: MsicCodeAssign) => {
      return `${msic.msicCode.code} - ${msic.msicCode.descriptionEn}`
    })
  }

  get businessAddressLabel(): string {
    return this.language.isMalay() ? "Alamat Perniagaan" : "Business Address"
  }

  get hasBusinessAddress(): boolean {
    return this.application.value.hasBusinessAddress
  }

  get businessAddress(): string {
    if (!this.application.value.hasBusinessAddress) {
      return "(No Business Address)"
    }

    return this.application.value.businessAddressLocation?.getMultilineAddress() ?? "(No Business Address)"
  }

  get addressLine1(): string {
    if (!this.hasBusinessAddress) {
      return "-"
    }

    return this.application.value.businessAddressLocation?.addressLine1.toUpperCase() ?? "-"
  }

  get addressLine2(): string {
    if (!this.hasBusinessAddress) {
      return "-"
    }

    return this.application.value.businessAddressLocation?.addressLine2?.toUpperCase() ?? "-"
  }

  get addressPostcode(): string {
    if (!this.hasBusinessAddress) {
      return "-"
    }

    return this.application.value.businessAddressLocation?.postcode ?? "-"
  }

  get addressCity(): string {
    if (!this.hasBusinessAddress) {
      return "-"
    }

    return this.application.value.businessAddressLocation?.city?.name?.toUpperCase() ?? "-"
  }

  get addressState(): string {
    if (!this.hasBusinessAddress) {
      return "-"
    }

    return this.application.value.businessAddressLocation?.state?.name?.toUpperCase() ?? "-"
  }

  get addressCountry(): string {
    if (!this.hasBusinessAddress) {
      return "-"
    }

    return this.application.value.businessAddressLocation?.country?.name?.toUpperCase() ?? "-"
  }

  get businessUrlLabel(): string {
    return this.language.isMalay() ? "URL Laman Web Perniagaan" : "Business Website URL"
  }

  get hasBusinessUrl(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value.businessUrl)
  }

  get businessUrl(): string {
    if (!this.hasBusinessUrl) {
      return this.language.isMalay() ? "Tiada URL Laman Web Perniagaan" : "No Business Website URL"
    }

    return this.application.value.businessUrl ?? ""
  }

  get businessEmailLabel(): string {
    return this.language.isMalay() ? "Alamat Emel Perniagaan" : "Business Email"
  }

  get hasBusinessEmail(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value.businessEmail)
  }

  get businessEmail(): string {
    if (!this.hasBusinessEmail) {
      return this.language.isMalay() ? "Tiada Alamat Emel Perniagaan" : "No Business Email"
    }

    return this.application.value.businessEmail ?? ""
  }

  get businessPhoneLabel(): string {
    return this.language.isMalay() ? "No Telefon Perniagaan" : "Business Phone No"
  }

  get hasBusinessPhone(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value.businessPhone)
  }

  get businessPhone(): string {
    if (!this.hasBusinessPhone) {
      return this.language.isMalay() ? "Tiada No Telefon Perniagaan" : "No Business Phone Number"
    }

    return this.application.value.businessPhone ?? ""
  }

  get hasPaid(): boolean {
    return (
      this.application.value.status !== StatusConstants.DRAFT &&
      this.application.value.status !== StatusConstants.PENDING
    )
  }

  get serviceApplicationId(): string {
    if (this.selectedDocumentTarget.value === DocumentTargets.TARGET_SECTION_201) {
      return this.selectedDirectorInvitationFor201.value?.id ?? this.applicationId.value
    }

    return this.applicationId.value
  }

  // region for names
  isNameReservationApplicationCompleted(name: string): boolean {
    if (!StringUtil.isNullOrEmpty(this.application.value.nameSelected?.name ?? "")) {
      return true
    }

    let nameReservationApplication = this.application.value.nameReservationApplications.find(
      (v: ApplicationNameReservation) => {
        return v.name === name
      }
    )

    if (!nameReservationApplication) {
      return false
    }

    return nameReservationApplication.status === "outcome"
  }

  isShowNameReservationApplication(name: string): boolean {
    return this.selectedNameReservationApplication.value === name
  }

  nameReservationApplicationNodeProps(name: string): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(
      this.hasPaid,
      this.isNameReservationApplicationCompleted(name),
      this.isShowNameReservationApplication(name)
    )
  }

  isNameReserved(name: string): boolean {
    return this.nameReservations.some((nr: ApplicationNameReservation) => {
      return nr.name === name
    })
  }

  get nameReservationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.hasPaid, this.isNameReservationCompleted, this.isShowSection27.value)
  }

  get isNameReservationCompleted(): boolean {
    return this.hasSubmittedNameReservation || this.isRegistrationCompleted
  }

  get nameReservationLabel(): string {
    return this.language.isMalay() ? "Permohonan Tempahan Nama" : "Application of Name Reservation"
  }

  get nameReservationSublabel(): string {
    return this.language.isMalay() ? "Seksyen 27 Akta Syarikat 2016" : "Section 27 of the Act"
  }

  get proposedNamesLabel(): string {
    return this.language.isMalay() ? "Nama yang Dicadangkan" : "Proposed Name"
  }

  get canReservedName(): boolean {
    if (!this.application.value) {
      return false
    }

    return StringUtil.isNullOrEmpty(this.application.value.nameSelected?.name ?? "")
  }

  get nameReservations(): ApplicationNameReservation[] {
    if (!this.application.value) {
      return []
    }

    return ObjectUtil.sort<ApplicationNameReservation>(
      this.application.value.nameReservationApplications,
      "createdAt",
      "desc"
    )
  }

  get nameOptions(): string[] {
    if (!this.application.value) {
      return []
    }

    let names: string[] = this.nameReservations.map((nr: ApplicationNameReservation) => {
      if (nr.status === StatusConstants.OUTCOME) {
        if (nr.ssmResult === StatusConstants.APPROVED) {
          return `${nr.name} <small><i>${this.language.isMalay() ? "(Dilluluskan)" : "(Approved)"}</i></small>`
        }

        if (nr.ssmResult === StatusConstants.REJECTED) {
          return `${nr.name} <small><i>${this.language.isMalay() ? "(Dilluluskan)" : "(Approved)"}</i></small>`
        }
      }

      return `${nr.name} <small><i>${this.language.isMalay() ? "(Sedang berjalan)" : "(Ongoing)"}</i></small>`
    })

    if (
      !StringUtil.isNullOrEmpty(this.application.value.name1?.name) &&
      !this.isNameReserved(this.application.value.name1?.name)
    ) {
      names.push(this.application.value.name1?.name ?? "")
    }

    if (
      !StringUtil.isNullOrEmpty(this.application.value.name2?.name ?? "") &&
      !this.isNameReserved(this.application.value.name2?.name ?? "")
    ) {
      names.push(this.application.value.name2?.name ?? "")
    }

    if (
      !StringUtil.isNullOrEmpty(this.application.value.name3?.name ?? "") &&
      !this.isNameReserved(this.application.value.name3?.name ?? "")
    ) {
      names.push(this.application.value.name3?.name ?? "")
    }

    return names
  }

  get selectedProposedNameForDisplay(): string {
    if (this.isShowProposedNames.value) {
      return this.language.isMalay() ? "Pilih Nama yang Dicadangkan" : "Select Proposed Name"
    }

    if (!this.application.value) {
      return "PROPOSED NAME"
    }

    if (this.application.value.nameSelected) {
      return this.application.value.nameSelected.getCompleteName()
    }

    let selectedName = this.selectedProposedName.value
    if (StringUtil.isNullOrEmpty(selectedName)) {
      return this.language.isMalay() ? "Pilih Nama yang Dicadangkan" : "Select Proposed Name"
    }

    let ongoingApplication = this.nameReservations.find((nr: ApplicationNameReservation) => {
      return (
        nr.status !== StatusConstants.OUTCOME && nr.ssmResult !== StatusConstants.REJECTED && nr.name === selectedName
      )
    })

    if (ongoingApplication) {
      return `${ongoingApplication.name} <small><i>${this.language.isMalay() ? "(Sedang Berjalan)" : "(Ongoing)"}</i></small>`
    }

    return selectedName
  }

  get nameDescriptionLabel(): string {
    return this.language.isMalay() ? "Keterangan bagi Nama yang dicadangkan" : "Description of Proposed Name"
  }

  get selectedNameDescription(): string {
    if (!this.application.value) {
      return "-"
    }

    let selectedName = this.selectedProposedName.value
    if (this.application.value.nameSelected) {
      return this.application.value.nameSelected.nameDescription ?? "-"
    }

    if (this.application.value.name1.name === selectedName) {
      return this.application.value.name1.nameDescription ?? "-"
    }

    if (this.application.value.name2?.name === selectedName) {
      return this.application.value.name2.nameDescription ?? "-"
    }

    if (this.application.value.name3?.name === selectedName) {
      return this.application.value.name3.nameDescription ?? "-"
    }

    return "-"
  }

  get aiSuggestedNameDescription(): string {
    if (StringUtil.isNullOrEmpty(this.businessNameDescriptionAI.value.resultDescription)) {
      if (this.businessNameDescriptionAI.value.isProcessing) {
        return this.language.isMalay()
          ? "SAIRA sedang berfikir... Sila tunggu sebentar."
          : "SAIRA is thinking... Please wait."
      }

      return this.language.isMalay() ? "Tanya SAIRA untuk cadangan." : "Ask SAIRA for suggestions."
    }

    return this.businessNameDescriptionAI.value.resultDescription?.toUpperCase() ?? ""
  }

  get uploadSection27Label(): string {
    if (this.isSection27Uploaded) {
      return this.language.isMalay() ? "Muat Naik Semula" : "Upload Again"
    }

    return this.language.isMalay() ? "Muat Naik" : "Upload"
  }

  get downloadDocumentSection27Label(): string {
    return this.language.isMalay() ? "Seksyen 27" : "Section 27"
  }

  get isSection27Uploaded(): boolean {
    if (!this.application.value.metaData || !this.application.value.metaData.notification_of_name_reservation) {
      return false
    }

    return true // TODO: update this
    // return this.uploadedDocumentChecker.value.isDocumentUploaded(
    //   DocumentTargets.TARGET_AMENDMENT_NAME_SECTION27,
    //   this.application.value?.createdAt ?? ""
    // )
  }

  get hasNextStepsForSection27(): boolean {
    return this.canSubmitSection27 || this.canUpdateSection27
  }

  get section27Applications(): ApplicationNameReservation[] {
    if (!this.application.value) {
      return []
    }

    // let test = new ApplicationNameReservation()
    // test.id = "1235345"
    // test.name = this.application.value.name1.name
    // test.submittedAt = "2026-11-16 10:00:00"
    // return [test]

    let nameReservations = this.application.value.nameReservationApplications.map((nr: ApplicationNameReservation) => {
      return new ApplicationNameReservation(nr)
    })

    let orderedApplications = ObjectUtil.sort<ApplicationNameReservation>(nameReservations, "submittedAt", "desc")

    return orderedApplications
  }

  get latestSection27Application(): ApplicationNameReservation | null {
    if (this.section27Applications.length <= 0) {
      return null
    }

    return this.section27Applications[0]
  }

  get canSubmitSection27(): boolean {
    return !this.latestSection27Application || this.latestSection27Application.ssmResult === StatusConstants.REJECTED
  }

  get canResubmitSection27(): boolean {
    return (
      this.latestSection27Application !== null && this.latestSection27Application.ssmResult === StatusConstants.QUERIED
    )
  }

  get canUpdateSection27(): boolean {
    return (
      this.latestSection27Application !== null && this.latestSection27Application.status === StatusConstants.SUBMITTED
    )
  }

  get section27ActionLabel(): string {
    if (this.isNameApproved) {
      return this.language.isMalay() ? "Lulus" : "Approved"
    }

    if (!this.canSubmitSection27 && !this.canUpdateSection27) {
      return this.language.isMalay() ? "Telah Ditempah" : "Reserved"
    }

    return this.language.isMalay() ? "Langkah Seterusnya" : "Next Step"
  }

  get submitSection27ApplicationLabel(): string {
    return this.language.isMalay() ? "Telah Hantar" : "Submitted"
  }

  get querySection27ApplicationLabel(): string {
    return this.language.isMalay() ? "Pertanyaan" : "Queried"
  }

  get resubmitSection27ApplicationLabel(): string {
    return this.language.isMalay() ? "Dihantar Semula" : "Resubmitted"
  }

  get approvedSection27Label(): string {
    return this.language.isMalay() ? "Lulus" : "Approved"
  }

  get rejectedSection27Label(): string {
    return this.language.isMalay() ? "Ditolak" : "Rejected"
  }

  get nameReservationRejectedProps(): PropsNameReservationRejected {
    return new PropsNameReservationRejected(
      "Incorporation of New Sdn Bhd",
      this.latestSection27Application?.name ?? "PROPOSED NAME"
    )
  }

  get hasSubmittedNameReservation(): boolean {
    return (
      this.section27Applications.length > 0 &&
      this.section27Applications.some((nr: ApplicationNameReservation) => {
        return nr.ssmResult !== StatusConstants.REJECTED && nr.ssmResult !== StatusConstants.QUERIED
      })
    )
  }

  get submittedNameReservationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(
      this.hasSubmittedNameReservation,
      this.isNameApproved,
      this.isShowNameReservation.value
    )
  }

  get submittedNameReservationLabel(): string {
    return this.language.isMalay() ? "Kelulusan Tempahan Nama" : "Approval of Name Reservation"
  }

  get submittedNameReservationSublabel(): string {
    return this.language.isMalay() ? "Status Tempahan Nama di SSM" : "Status of Name Reserved with SSM"
  }

  get submittedNameReservationDetails(): string {
    let nameReservation = this.latestSection27Application
    if (!nameReservation) {
      return ``
    }

    let time = useLocalTime()

    let label = this.language.isMalay() ? "Dihantar pada" : "Submitted at"
    let content = `
      <b>${label} :</b> ${time.formatDateTimeFull(nameReservation.submittedAt)}
    `

    if (
      !StringUtil.isNullOrEmpty(nameReservation.ssmQueryEn) ||
      !StringUtil.isNullOrEmpty(nameReservation.ssmQueryBm)
    ) {
      let query =
        !StringUtil.isNullOrEmpty(nameReservation.ssmQueryEn) && !this.language.isMalay()
          ? nameReservation.ssmQueryEn
          : nameReservation.ssmQueryBm

      let queryLabel = this.language.isMalay() ? "Kueri" : "Query"
      content = `${content}
        <br>
        <b>${queryLabel} :</b><br>${query}
      `
    }

    if (!StringUtil.isNullOrEmpty(nameReservation.resubmittedAt)) {
      let dateLabel = this.language.isMalay() ? "Dihantar Semula pada" : "Submitted at"
      content = `${content}
        <br>
        <b>${dateLabel} :</b> ${time.formatDateTimeFull(nameReservation.resubmittedAt)}
      `
    }

    if (nameReservation.status === "outcome") {
      let applicationStatus =
        nameReservation.ssmResult === "approved"
          ? this.language.isMalay()
            ? "Diluluskan pada"
            : "Approved at"
          : this.language.isMalay()
            ? "Ditolak pada"
            : "Rejected at"

      content = `${content}
        <br>
        <b>${applicationStatus} :</b> ${time.formatDateOnlyFull(nameReservation.resultAt)}
      `
    }

    return content
  }

  // registration of incoporation
  get registrationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(
      this.isNameApproved,
      this.isRegistrationCompleted,
      this.isShowRegistration.value
    )
  }

  get isRegistrationCompleted(): boolean {
    return this.application.value.metaData !== null && !!this.application.value.metaData.company_data
  }

  get registrationLabel(): string {
    return this.language.isMalay() ? "Pemerbadanan Sdn Bhd Baharu" : "Incorporation of New Sdn Bhd"
  }

  get registrationSublabel(): string {
    return this.language.isMalay() ? "Pendaftaran Pemerbadanan" : "Registration of Incorporation"
  }

  get registeredLabel(): string {
    return this.language.isMalay() ? "Diluluskan" : "Approved"
  }

  get uploadSuperformLabel(): string {
    return this.language.isMalay() ? "Muat Naik Superform" : "Upload Superform"
  }

  get isSuperformUploaded(): boolean {
    if (!this.application.value.metaData) {
      return false
    }

    return (
      this.application.value.metaData.superform !== undefined &&
      !StringUtil.isNullOrEmpty(this.application.value.metaData.superform)
    )
  }

  get downloadSuperformLabel(): string {
    return this.language.isMalay() ? "Muat Turun Superform" : "Download Superform"
  }

  get hasNextStepsForRegistration(): boolean {
    return !this.isIncorporationApproved
  }

  get registrationActionLabel(): string {
    if (!this.hasNextStepsForRegistration) {
      return this.language.isMalay() ? "Diluluskan" : "Approved"
    }

    return this.language.isMalay() ? "Seterusnya" : "Next Steps"
  }

  get isIncorporationApproved(): boolean {
    return this.application.value.metaData !== null && !!this.application.value.metaData.company_data
  }

  get approvedRegistrationLabel(): string {
    return this.language.isMalay() ? "Diluluskan" : "Approved"
  }

  get generateSection236Label(): string {
    return this.language.isMalay() ? "Seksyen 236(3)" : "Section 236(3)"
  }

  get corporateProfileLabel(): string {
    return this.language.isMalay() ? "Profil Korporat" : "Corporate Profile"
  }

  // Completion of Incorporation
  get completionnNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(
      this.isRegistrationCompleted,
      this.isIncorporationCompleted,
      this.isShowCompletion.value
    )
  }

  get isIncorporationCompleted(): boolean {
    return this.application.value.status === StatusConstants.COMPLETED
  }

  get completionOfIncorporationLabel(): string {
    return this.language.isMalay() ? "Pemerbadanan Selesai" : "Completion of Incorporation"
  }

  get completionOfIncorporationSublabel(): string {
    return this.language.isMalay() ? "Penubuhan Sdn Bhd Baharu" : "Creation of New Sdn Bhd"
  }

  get hasNextStepsForCompletion(): boolean {
    return this.application.value.status !== StatusConstants.COMPLETED
  }

  get uploadlCOILabel(): string {
    return this.language.isMalay() ? "Muat Naik COI" : "Upload COI"
  }

  get isCOIUploaded(): boolean {
    if (!this.application.value.metaData) {
      return false
    }

    return (
      this.application.value.metaData.certificate_of_incorporation !== undefined &&
      !StringUtil.isNullOrEmpty(this.application.value.metaData.certificate_of_incorporation)
    )
  }

  get downloadCOILabel(): string {
    return this.language.isMalay() ? "Muat Turun COI" : "Download COI"
  }

  get documentsToGenerateLabel(): string {
    return this.language.isMalay() ? "Dokumen yang Diperlukan" : "Required Documents"
  }

  get generateLabel(): string {
    return this.language.isMalay() ? "Hasilkan" : "Generate"
  }

  get hasGeneratedSection201(): boolean {
    return this.application.value.metaData !== null && !!this.application.value.metaData.section201
  }

  get haveAllDirectorsSigned(): boolean {
    return this.application.value.directorInvitations.every((director: DirectorInvitation) => {
      return director.signatureId !== null
    })
  }

  get nameOfDirectorsNotSigned(): string {
    let unsignedDirectors = this.application.value.directorInvitations
      .filter((director: DirectorInvitation) => {
        return director.signatureId === null
      })
      .map((director: DirectorInvitation) => {
        return director.name
      })

    let prefix = this.language.isMalay() ? "Pengarah yang belum menandatangani" : "Directors who have not signed"

    return `${prefix}: ${unsignedDirectors.join(", ")}`
  }

  get hasGeneratedSection236(): boolean {
    return this.application.value.metaData !== null && !!this.application.value.metaData.section236
  }

  get hasPurchasedCorporateProfile(): boolean {
    return this.application.value.metaData !== null && !!this.application.value.metaData.corporate_profile
  }

  get completionActionLabel(): string {
    if (!this.hasNextStepsForCompletion) {
      return this.language.isMalay() ? "Selesai" : "Completed"
    }

    return this.language.isMalay() ? "Seterusnya" : "Next Steps"
  }

  get areDocumentsReadyToConvert(): boolean {
    return (
      this.application.value.metaData !== null &&
      !!this.application.value.metaData.company_data &&
      !!this.application.value.metaData.section236
    )
  }

  get convertLabel(): string {
    return this.language.isMalay() ? "Selesai" : "Complete"
  }

  get companyToConvert(): Company {
    let company = new Company()

    let registrationNumberNew = this.application.value.metaData?.company_data?.registrationNumberNew ?? ""
    let registrationNumberOld = this.application.value.metaData?.company_data?.registrationNumberOld ?? ""

    company.name = this.application.value.nameSelected?.name ?? ""
    company.nameType = this.application.value.nameSelected?.nameType ?? ""
    company.nameDescription = this.application.value.nameSelected?.nameDescription ?? "-"
    company.registrationNumberNew = registrationNumberNew ?? ""
    company.registrationNumberOld = registrationNumberOld ?? ""
    company.businessDescription = this.application.value.businessDescription
    company.hasBusinessAddress = this.application.value.hasBusinessAddress
    company.businessAddressLocation = this.application.value.hasBusinessAddress
      ? new Location(this.application.value.businessAddressLocation)
      : null
    company.registeredAddressLocation = new Location()
    company.registeredAddressLocation.addressLine1 = "D-1-6, FIRST FLOOR, BLOCK D, SEKITAR26 ENTERPRISE"
    company.registeredAddressLocation.addressLine2 = "PERSIARAN HULU SELANGOR, SEKSYEN 26"
    company.registeredAddressLocation.postcode = "40400"
    company.registeredAddressLocation.city = new City()
    company.registeredAddressLocation.city.id = 61096
    company.registeredAddressLocation.city.name = "SHAH ALAM"
    company.registeredAddressLocation.state = new State()
    company.registeredAddressLocation.state.id = 23
    company.registeredAddressLocation.country = new Country()
    company.registeredAddressLocation.country.id = 87
    company.applicationIncorporationId = this.application.value.id
    company.incorporatedAt = this.application.value.metaData?.company_data?.incorporatedAt ?? null

    return company
  }

  // MSIC Codes
  get firstSelectedMsicCodeName(): string {
    if (!this.selectedMsicCodeIds.value[0] || StringUtil.isNullOrEmpty(this.selectedMsicCodeIds.value[0])) {
      return ""
    }

    let msicCode = this.msicCodes.value.find((msicCode: MsicCode) => {
      return msicCode.id === this.selectedMsicCodeIds.value[0]
    })

    if (!msicCode) {
      return ""
    }

    return `${msicCode.code} - ${msicCode.descriptionEn}`
  }

  get firstMsicCodeOptions(): SelectOption[] {
    return this.msicCodes.value
      .filter((msicCode: MsicCode) => {
        if (!this.searchTextsForMsicCodes.value[0] || StringUtil.isNullOrEmpty(this.searchTextsForMsicCodes.value[0])) {
          return true
        }

        return (
          StringUtil.contains(msicCode.code, this.searchTextsForMsicCodes.value[0]) ||
          StringUtil.contains(msicCode.description, this.searchTextsForMsicCodes.value[0]) ||
          StringUtil.contains(msicCode.descriptionEn, this.searchTextsForMsicCodes.value[0])
        )
      })
      .map((msicCode: MsicCode) => {
        return new SelectOption(msicCode.id, msicCode.id, `${msicCode.code} - ${msicCode.descriptionEn}`)
      })
  }

  get secondSelectedMsicCodeName(): string {
    if (!this.selectedMsicCodeIds.value[1] || StringUtil.isNullOrEmpty(this.selectedMsicCodeIds.value[1])) {
      return ""
    }

    let msicCode = this.msicCodes.value.find((msicCode: MsicCode) => {
      return msicCode.id === this.selectedMsicCodeIds.value[1]
    })

    if (!msicCode) {
      return ""
    }

    return `${msicCode.code} - ${msicCode.descriptionEn}`
  }

  get secondMsicCodeOptions(): SelectOption[] {
    return this.msicCodes.value
      .filter((msicCode: MsicCode) => {
        if (!this.searchTextsForMsicCodes.value[1] || StringUtil.isNullOrEmpty(this.searchTextsForMsicCodes.value[1])) {
          return true
        }

        return (
          StringUtil.contains(msicCode.code, this.searchTextsForMsicCodes.value[1]) ||
          StringUtil.contains(msicCode.description, this.searchTextsForMsicCodes.value[1]) ||
          StringUtil.contains(msicCode.descriptionEn, this.searchTextsForMsicCodes.value[1])
        )
      })
      .map((msicCode: MsicCode) => {
        return new SelectOption(msicCode.id, msicCode.id, `${msicCode.code} - ${msicCode.descriptionEn}`)
      })
  }

  get thirdSelectedMsicCodeName(): string {
    if (!this.selectedMsicCodeIds.value[2] || StringUtil.isNullOrEmpty(this.selectedMsicCodeIds.value[2])) {
      return ""
    }

    let msicCode = this.msicCodes.value.find((msicCode: MsicCode) => {
      return msicCode.id === this.selectedMsicCodeIds.value[2]
    })

    if (!msicCode) {
      return ""
    }

    return `${msicCode.code} - ${msicCode.descriptionEn}`
  }

  get thirdMsicCodeOptions(): SelectOption[] {
    return this.msicCodes.value
      .filter((msicCode: MsicCode) => {
        if (!this.searchTextsForMsicCodes.value[2] || StringUtil.isNullOrEmpty(this.searchTextsForMsicCodes.value[2])) {
          return true
        }

        return (
          StringUtil.contains(msicCode.code, this.searchTextsForMsicCodes.value[2]) ||
          StringUtil.contains(msicCode.description, this.searchTextsForMsicCodes.value[2]) ||
          StringUtil.contains(msicCode.descriptionEn, this.searchTextsForMsicCodes.value[2])
        )
      })
      .map((msicCode: MsicCode) => {
        return new SelectOption(msicCode.id, msicCode.id, `${msicCode.code} - ${msicCode.descriptionEn}`)
      })
  }

  get uploadDocumentProps(): PropsUploadDocument {
    let props = new PropsUploadDocument("")

    props.canUploadImage = false
    props.canUploadPdf = true

    return props
  }

  // other items to prepare
  get otherRequirementNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(
      this.isRegistrationCompleted,
      this.isIncorporationCompleted,
      this.isShowCompletion.value
    )
  }

  get otherRequirementsLabel(): string {
    return this.language.isMalay() ? "Item Lain-Lain Dibeli" : "Additional Items Purchased"
  }

  get otherRequirementsSublabel(): string {
    return this.language.isMalay()
      ? "Item tambahan yang telah dibayar sekali bersama permohonan"
      : "Add-on Items paid for during application"
  }

  get otherItemsToPrepareLabel(): string {
    return this.language.isMalay() ? "Keperluan Lain-Lain" : "Other Requirements"
  }

  get paymentOrderItem(): PaymentOrderItem {
    return (
      this.paymentOrder.value.items.find((poi: PaymentOrderItem) => {
        return (
          poi.targetType === CompanyConstants.TARGET_APPLICATION_INCORPORATE &&
          poi.targetId === this.application.value?.id
        )
      }) ?? new PaymentOrderItem()
    )
  }

  get otherRequirements(): PaymentOrderItemOptional[] {
    return this.paymentOrderItem.optionals
  }

  get hasOtherRequirements(): boolean {
    return this.otherRequirements.length > 0
  }

  get isRoundedChopRequired(): boolean {
    return this.otherRequirements.some((poio: PaymentOrderItemOptional) => {
      return StringUtil.contains(poio.serviceName, "company chop")
    })
  }

  get roundedChopLabel(): string {
    return "Rounded Company Chop (R24 Colop)"
  }

  get isSuperformRequired(): boolean {
    return this.otherRequirements.some((poio: PaymentOrderItemOptional) => {
      return StringUtil.contains(poio.serviceName, "superform")
    })
  }

  get superformLabel(): string {
    return "Superform"
  }

  get promoterPropsUserDetail(): PropsUserDetail {
    return new PropsUserDetail(this.applicant.value, this.applicant.value.detail ?? new UserDetail())
  }
}
