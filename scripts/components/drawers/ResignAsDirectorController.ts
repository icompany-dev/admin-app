import type { PropsResignAsDirector } from "~/scripts/props/PropsResignAsDirector"
import { BaseDrawerController } from "./BaseDrawerController"
import { Director } from "~/scripts/models/Director"
import { SignatureGroup } from "~/scripts/models/SignatureGroup"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { ObjectUtil } from "~/scripts/utils/Object"
import { SignatureItem } from "~/scripts/types/SignatureItem"

export class ResignAsDirectorController extends BaseDrawerController {
  companyId: Ref<string> = ref<string>("")
  director: Ref<Director> = ref<Director>(new Director())

  signatureGroups: Ref<SignatureGroup[]> = ref<SignatureGroup[]>([])

  includeSignature: Ref<boolean> = ref<boolean>(false)
  documentDate: Ref<string> = ref<string>("")

  isUpdating: Ref<boolean> = ref<boolean>(false)

  noticeRef: any | null = null

  constructor(props: PropsResignAsDirector, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setNoticeRef(noticeRef: any): void {
    this.noticeRef = noticeRef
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

  onIncludeSignatureChanged(): void {
    let signatureItem = this.includeSignature ? this.signatureItem : this.emptySignatureItem

    if (!this.noticeRef) {
      return
    }

    this.noticeRef.overrideSignatureItem(signatureItem)
  }

  onDocumentDateChanged(): void {
    if (!this.noticeRef) {
      return
    }

    this.noticeRef.overrideDocumentDate(this.documentDate)
  }

  async onProceedClicked(): Promise<void> {}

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
    return this.language.isMalay() ? "Tarikh Perletakan Jawatan" : "Date of Resignation"
  }

  get canProceed(): boolean {
    return true // No reason to not be able to
  }
}
