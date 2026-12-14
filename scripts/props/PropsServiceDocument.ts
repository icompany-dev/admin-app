import type { PropType } from "vue"

export interface IPropsServiceDocument<T> {
  companyId: string
  applicationId: string | null
  application?: T | null
  isInPreviewMode: boolean
  isAcknowledgeService: boolean
  isPhysicalSignature: boolean
  isElectronicSignature: boolean
}

export class PropsServiceDocument<T> implements IPropsServiceDocument<T> {
  companyId: string
  applicationId: string | null
  declare application?: T | null
  isInPreviewMode: boolean
  isAcknowledgeService: boolean
  isPhysicalSignature: boolean
  isElectronicSignature: boolean

  constructor(props: IPropsServiceDocument<T>) {
    this.companyId = props.companyId
    this.applicationId = props.applicationId

    if ("application" in props) {
      this.application = props.application ?? null
    }

    this.isInPreviewMode = props.isInPreviewMode
    this.isAcknowledgeService = props.isAcknowledgeService
    this.isPhysicalSignature = props.isPhysicalSignature
    this.isElectronicSignature = props.isElectronicSignature
  }
}

export const serviceDocumentPropDefinitions = {
  // Notes: for the defaults
  companyId: { type: String, required: true },
  applicationId: { type: String as PropType<string | null>, default: null },
  isDocumentEnlarged: { type: Boolean, default: false },
  isInPreviewMode: { type: Boolean, default: true },
  isAcknowledgeService: { type: Boolean, default: false },
  isPhysicalSignature: { type: Boolean, default: false },
  isElectronicSignature: { type: Boolean, default: false },
} as const
