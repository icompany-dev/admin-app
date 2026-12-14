// This contains the strings for global emit messages
export class EmitMessages {
  static BACK: string = "back"
  static NEXT: string = "next"
  static CANCEL: string = "cancel"
  static CLOSE: string = "close"
  static RETRY: string = "retry"
  static SUBMIT: string = "submit"
  static SIGNED: string = "signed"

  static DONE_LOADING: string = "doneLoading"
  static GO_TO_NEW: string = "goToNew"
  static GO_TO_EXISTING: string = "goToExisting"
  static HAS_EXISTING_APPLICATION: string = "hasExistingApplication"
  static HAS_PAST_APPLICATIONS: string = "hasPastApplications"
  static ISSUE: string = "issue"
  static MAILROOM_SERVICE: string = "mailroomService"
  static NO_EXISTING_APPLICATION: string = "noExistingApplication"
  static PAY: string = "pay"
  static PROCEED: string = "proceed"
  static REFRESH: string = "refresh"
  static RESIGN_AS_DIRECTOR: string = "resignAsDirector"
  static RESERVE_NAME_FIRST: string = "reserveNameFirst"
  static SSM_CORPORATE_PROFILE: string = "ssmCorporateProfile"
  static UPDATE_CART: string = "updateCart"
  static VIEW_MODE_CHANGED: string = "viewModeChanged"
  static MISSING_STEP: string = "missingStep"
  static DOCUMENT_GENERATED: string = "documentGenerated"
  static UPLOADED: string = "uploaded"
  static REMOVED: string = "removed"
  static SUCCESS: string = "success"
  static SHOW_DOCUMENT: string = "showDocument"
  static ZOOM_OUT: string = "zoomOut"
  static ZOOM_IN: string = "zoomIn"
  static UPDATING_DOCUMENT: string = "updatingDocument"
  static DOCUMENT_UPDATED: string = "documentUpdated"
  static DOCUMENT_READY: string = "documentReady"
  static MAKE_PAYMENT: string = "makePayment"
  static UPDATE_PASCA: string = "updatePasca"
  static ACKNOWLEDGE_SERVICE: string = "acknowledgeService"
  static APPLICATION_UPDATED: string = "applicationUpdated"

  static COMPANY_SERVICES: string[] = [
    this.BACK,
    this.DONE_LOADING,
    this.GO_TO_NEW,
    this.GO_TO_EXISTING,
    this.HAS_EXISTING_APPLICATION,
    this.HAS_PAST_APPLICATIONS,
    this.ISSUE,
    this.NO_EXISTING_APPLICATION,
    this.PAY,
    this.UPDATE_CART,
    this.VIEW_MODE_CHANGED,
    this.MISSING_STEP,
  ]

  static APPLICATION_SERVICES: string[] = [
    "applicationId",
    "paymentOrderId",
    "pa",
    "documentSelected",
    "download",
    "generate",
    "company",
    "show",
    "hide",
    "convertToForms",
    "dataUpdated",
    "showPdf",
  ]
  static POPUPS: string[] = [this.BACK, this.PROCEED, this.UPLOADED, this.SUCCESS]

  static APPLICATION_DOCUMENT_SERVICE: string[] = [
    this.BACK,
    this.ZOOM_OUT,
    this.ZOOM_IN,
    this.APPLICATION_UPDATED,
    this.SIGNED,
    this.UPDATING_DOCUMENT,
    this.DOCUMENT_UPDATED,
    this.DOCUMENT_READY,
    this.MAKE_PAYMENT,
  ]
}
