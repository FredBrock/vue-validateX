import type { DocumentTypeId, SelectionPolicy, ValidationContext } from './types'

type PolicyRule = (ctx: ValidationContext) => boolean

function allowDocuments(documentTypeIds: DocumentTypeId[]): PolicyRule {
  return (ctx) => documentTypeIds.includes(ctx.documentTypeId)
}

function composePolicy(
  id: string,
  allowedDocumentTypeIds: DocumentTypeId[],
  rules: PolicyRule[],
): SelectionPolicy {
  return {
    id,
    validate(ctx) {
      const valid = rules.every((rule) => rule(ctx))

      return {
        valid,
        allowedDocumentTypeIds,
      }
    },
  }
}

function createAllowListPolicy(id: string, allowedDocumentTypeIds: DocumentTypeId[]): SelectionPolicy {
  return composePolicy(id, allowedDocumentTypeIds, [allowDocuments(allowedDocumentTypeIds)])
}

export const policyRegistry: Record<string, SelectionPolicy> = {
  'mainland-policy': createAllowListPolicy('mainland-policy', ['resident-id', 'military-id']),
  'greater-china-policy': createAllowListPolicy('greater-china-policy', [
    'hk-macao-taiwan-document',
    'passport',
  ]),
  'foreign-policy': createAllowListPolicy('foreign-policy', ['passport', 'permanent-residence-id']),
}
