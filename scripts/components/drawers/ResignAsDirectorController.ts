import type { PropsResignAsDirector } from "~/scripts/props/PropsResignAsDirector"
import { BaseDrawerController } from "./BaseDrawerController"
import { Director } from "~/scripts/models/Director"
import { SignatureGroup } from "~/scripts/models/SignatureGroup"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { ObjectUtil } from "~/scripts/utils/Object"
import { SignatureItem } from "~/scripts/types/SignatureItem"
import { DocumentScaler } from "~/scripts/library/DocumentScaler"
import { PaperOrientation } from "~/scripts/constants/Paper"
import { Toast } from "~/scripts/library/Toast"

export class ResignAsDirectorController extends BaseDrawerController {
  companyId: Ref<string> = ref<string>("")
  director: Ref<Director> = ref<Director>(new Director())

  signatureGroups: Ref<SignatureGroup[]> = ref<SignatureGroup[]>([])

  includeSignature: Ref<boolean> = ref<boolean>(false)
  isNotifyViaEmail: Ref<boolean> = ref<boolean>(false)
  documentDate: Ref<string> = ref<string>("")

  isUpdating: Ref<boolean> = ref<boolean>(false)

  isDocumentEnlarged: Ref<boolean> = ref<boolean>(false)

  noticeRef: any | null = null
  documentContainerRef: any | null = null
  documentRef: any | null = null

  containerStyle: Ref<string> = ref<string>("")

  constructor(props: PropsResignAsDirector, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setNoticeRef(noticeRef: any): void {
    this.noticeRef = noticeRef
  }

  setDocumentContainerRef(documentContainerRef: any): void {
    this.documentContainerRef = documentContainerRef

    this.containerStyle.value = this.documentContainerStyle
  }

  setDocumentRef(documentRef: any): void {
    this.documentRef = documentRef
  }

  async setDataFromProps(props: PropsResignAsDirector): Promise<void> {
    this.director.value = new Director(props.director)

    if (props.companyId !== this.companyId.value) {
      this.companyId.value = props.companyId
      await this.fetchSignatures()
    }
  }

  resetValues(): void {
    this.director.value = new Director()
    this.isDocumentEnlarged.value = false
    this.isUpdating.value = false
    this.isNotifyViaEmail.value = false
    this.includeSignature.value = false
  }

  async fetchSignatures(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    this.signatureGroups.value = []

    try {
      let repository = useSignatureStore()
      let response = await repository.fetchByGroup(this.companyId.value, "director")

      if (!response) {
        return
      }

      let signatureGroups = response.map((d: any) => {
        return new SignatureGroup(d)
      })

      if (signatureGroups.length <= 0) {
        return
      }

      let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(signatureGroups, "createdAt", "desc")

      this.signatureGroups.value = orderedSignatureGroups
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFetchAll()
        error.handle()
      }
    }
  }

  onIncludeSignatureClicked(): void {
    this.includeSignature.value = !this.includeSignature.value

    let signatureItem = this.includeSignature.value ? this.signatureItem : this.emptySignatureItem

    if (!this.noticeRef) {
      return
    }

    this.noticeRef.overrideSignatureItem(signatureItem)
  }

  onDocumentDateChanged(): void {
    if (!this.noticeRef) {
      return
    }

    this.noticeRef.overrideDocumentDate(this.documentDate.value)
  }

  async onMagnifyingGlassClicked(): Promise<void> {
    this.isDocumentEnlarged.value = !this.isDocumentEnlarged.value

    await nextTick()

    this.containerStyle.value = this.documentContainerStyle
  }

  async onProceedClicked(): Promise<void> {
    if (this.isUpdating.value) {
      return
    }

    this.isUpdating.value = true

    try {
      // 1. add new application for resignation of director

      // 2. Add signature

      // 3. complete the service without the notification

      if (this.isNotifyViaEmail.value) {
        this.emitEvents("sendEmail", [this.director.value.email])
      }

      let toastTitle = this.language.isMalay()
        ? "Pengarah telah dikeluarkan dari Badan Pengarah."
        : "The Director is removed from the Board of Directors."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.hide()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdating.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? `Letak Jawatan sebagai Pengarah` : `Resignation as Director`
  }

  get directorsSignature(): SignatureGroup[] {
    if (StringUtil.isNullOrEmpty(this.director.value.id)) {
      return []
    }

    return this.signatureGroups.value.filter((sg: SignatureGroup) => {
      return sg.group?.id === this.director.value.id
    })
  }

  get signatureGroup(): SignatureGroup | null {
    if (this.directorsSignature.length <= 0) {
      return null
    }

    return this.directorsSignature[0]
  }

  get emptySignatureItem(): SignatureItem {
    return new SignatureItem(
      null,
      false,
      false,
      false,
      this.director.value.name,
      this.director.value.email,
      "Director",
      true
    )
  }

  get signatureItem(): SignatureItem {
    let hasSigned = !StringUtil.isNullOrEmpty(this.signatureGroup?.signature?.url ?? "")
    return new SignatureItem(
      this.signatureGroup?.signature?.url ?? "",
      hasSigned,
      false,
      false,
      this.director.value.name,
      this.director.value.email,
      "Director",
      true
    )
  }

  get canIncludeSignature(): boolean {
    return this.signatureGroup !== null
  }

  get signatureLabel(): string {
    return this.language.isMalay() ? "Sertakan Tandatangan" : "Include Signature"
  }

  get documentDateLabel(): string {
    return this.language.isMalay() ? "Tarikh Notis" : "Notice Date"
  }

  get notifyViaEmailCompleted(): string {
    return this.language.isMalay() ? "Maklumkan melalui Emel" : "Notify via Email on Complete"
  }

  get canProceed(): boolean {
    return true // No reason to not be able to
  }

  get paperHeightInPx(): number {
    return (297 / 25.4) * 96
  }

  get paperWidthInPx(): number {
    return (210 / 25.4) * 96
  }

  get documentScale(): number {
    if (this.isDocumentEnlarged.value) {
      return 1
    }

    if (!this.documentContainerRef) {
      let documentScaler = new DocumentScaler(PaperOrientation.Portrait)
      return documentScaler.scaleFactor
    }

    let documentContainer = this.documentContainerRef as HTMLDivElement
    let containerHeight = documentContainer.offsetHeight
    let containerWidth = documentContainer.offsetWidth

    let pageHeight = containerHeight
    let pageWidth = containerWidth

    if (pageHeight >= this.paperHeightInPx && pageWidth >= this.paperWidthInPx) {
      return 1
    }

    let scaleFactor = 1
    if (pageHeight < this.paperHeightInPx) {
      scaleFactor = pageHeight / this.paperHeightInPx
    } else {
      scaleFactor = pageWidth / this.paperWidthInPx
    }

    return scaleFactor
  }

  get documentContainerStyle(): string {
    let scale = this.documentScale

    return `transform: scale(${scale})`
  }
}
