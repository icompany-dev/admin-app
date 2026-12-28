import type { PropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"
import { BaseDrawerController } from "./BaseDrawerController"
import { FinancialStatementXBRLGenerator } from "~/scripts/library/FinancialStatementXBRLGenerator"
import type { AccountingStandard } from "~/scripts/types/AnnualReturnXBRLGenerator"
import { StringUtil } from "~/scripts/utils/String"
import type { MbrsFinancialData } from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
import { Error } from "~/scripts/library/Error"

export class GenerateXBRLForFinancialStatementController extends BaseDrawerController {
  fsFileUrl: Ref<string> = ref<string>("")
  fsFileName: Ref<string> = ref<string>("")

  xbrlGenerator = ref<FinancialStatementXBRLGenerator>(new FinancialStatementXBRLGenerator("MPERS"))

  isUseMpers: Ref<boolean> = ref<boolean>(true)
  isGeneratingXBRL: Ref<boolean> = ref<boolean>(true)

  mappedData: Ref<MbrsFinancialData | null> = ref<MbrsFinancialData | null>(null)

  constructor(props: PropsGenerateXBRLForFS, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsGenerateXBRLForFS): Promise<void> {
    this.fsFileUrl.value = props.fsFileUrl
    this.fsFileName.value = props.fsFileName

    await this.runOcr()
  }

  resetValues(): void {
    this.fsFileUrl.value = ""
  }

  onUseMpersClicked(isUseMpers: boolean): void {
    this.isUseMpers.value = isUseMpers

    let accountingStandard = this.isUseMpers.value ? "MPERS" : "MFRS"
    this.xbrlGenerator.value.setStandard(accountingStandard as AccountingStandard)
  }

  async runOcr(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.fsFileUrl.value)) {
      return
    }

    this.xbrlGenerator.value.runOcr(this.fsFileUrl.value, this.fsFileName.value)
  }

  async onProceedClicked(): Promise<void> {
    if (this.isOcrRunning || this.isGeneratingXBRL.value || !this.xbrlGenerator.value) {
      return
    }

    this.isGeneratingXBRL.value = true

    try {
      let response = await this.xbrlGenerator.value.generateZipPackage()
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
      this.isGeneratingXBRL.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? "Jana XBRL bagi Penyata Kewangan" : "Generate XBRL for Financial Statements"
  }

  get isOcrRunning(): boolean {
    return this.xbrlGenerator.value.isOcrRunning
  }

  get canProceed(): boolean {
    return true // find out what we need
  }
}
