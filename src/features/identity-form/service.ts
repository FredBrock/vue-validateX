import { documentCatalog, nationalityCatalog } from './catalog'
import { policyRegistry } from './policies'
import type {
  DocumentDefinition,
  DocumentTypeId,
  FormSelection,
  NationalityDefinition,
  NationalityId,
  ValidationContext,
  ValidationResult,
} from './types'

function createMapById<T extends { id: string }>(items: T[]) {
  return Object.fromEntries(items.map((item) => [item.id, item])) as Record<string, T>
}

export function createIdentityFormService() {
  const documentMap = createMapById(documentCatalog)
  const nationalityMap = createMapById(nationalityCatalog)
  const defaultNationality = nationalityCatalog[0]!
  const defaultDocument = documentCatalog[0]!
  const defaultPolicy = policyRegistry[defaultNationality.policyId]!

  function getAllDocuments(): DocumentDefinition[] {
    return documentCatalog
  }

  function getAllNationalities(): NationalityDefinition[] {
    return nationalityCatalog
  }

  function getDocument(documentTypeId: DocumentTypeId): DocumentDefinition {
    return documentMap[documentTypeId] ?? defaultDocument
  }

  function getNationality(nationalityId: NationalityId): NationalityDefinition {
    return nationalityMap[nationalityId] ?? defaultNationality
  }

  function getPolicy(nationalityId: NationalityId) {
    const nationality = getNationality(nationalityId)
    return policyRegistry[nationality.policyId] ?? defaultPolicy
  }

  function getAllowedDocuments(nationalityId: NationalityId): DocumentDefinition[] {
    const policy = getPolicy(nationalityId)
    const validation = policy.validate({
      nationalityId,
      documentTypeId: defaultDocument.id,
      phase: 'change',
    })

    return validation.allowedDocumentTypeIds
      .map((documentTypeId) => documentMap[documentTypeId])
      .filter((document): document is DocumentDefinition => Boolean(document))
  }

  function validateSelection(ctx: ValidationContext): ValidationResult {
    const nationality = getNationality(ctx.nationalityId)
    const document = getDocument(ctx.documentTypeId)
    const policy = getPolicy(ctx.nationalityId)
    const baseResult = policy.validate(ctx)

    if (baseResult.valid) {
      return baseResult
    }

    const allowedLabels = baseResult.allowedDocumentTypeIds
      .map((documentTypeId) => getDocument(documentTypeId).label)
      .join('、')

    return {
      ...baseResult,
      message: `${nationality.label}不能选择“${document.label}”，请改选：${allowedLabels}。`,
    }
  }

  function getDefaultSelection(): FormSelection {
    return {
      nationalityId: defaultNationality.id,
      documentTypeId: defaultDocument.id,
    }
  }

  return {
    getAllDocuments,
    getAllNationalities,
    getAllowedDocuments,
    getDocument,
    getNationality,
    getDefaultSelection,
    validateSelection,
  }
}

export const identityFormService = createIdentityFormService()
