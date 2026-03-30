export type NationalityId = string
export type DocumentTypeId = string
export type PolicyId = string
export type ValidationPhase = 'change' | 'submit'

export type DocumentDefinition = {
  id: DocumentTypeId
  label: string
}

export type NationalityDefinition = {
  id: NationalityId
  label: string
  description: string
  policyId: PolicyId
}

export type ValidationContext = {
  nationalityId: NationalityId
  documentTypeId: DocumentTypeId
  phase: ValidationPhase
}

export type ValidationResult = {
  valid: boolean
  allowedDocumentTypeIds: DocumentTypeId[]
  message?: string
}

export type FormSelection = {
  nationalityId: NationalityId
  documentTypeId: DocumentTypeId
}

export interface SelectionPolicy {
  id: PolicyId
  validate(ctx: ValidationContext): Omit<ValidationResult, 'message'>
}
