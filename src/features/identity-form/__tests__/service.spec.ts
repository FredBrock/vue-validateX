import { describe, expect, it } from 'vitest'

import { createIdentityFormService } from '../service'

describe('identityFormService', () => {
  const service = createIdentityFormService()

  it('returns all document definitions for the shared selector', () => {
    expect(service.getAllDocuments().map((document) => document.label)).toEqual([
      '居民身份证',
      '护照',
      '军人证',
      '港澳台证件',
      '外国人永久居留身份证',
    ])
  })

  it('returns only mainland-allowed documents for mainland china', () => {
    expect(service.getAllowedDocuments('china-mainland').map((document) => document.label)).toEqual([
      '居民身份证',
      '军人证',
    ])
  })

  it('reuses the same policy for hong kong, macao, and taiwan', () => {
    expect(service.getAllowedDocuments('china-hong-kong').map((document) => document.label)).toEqual([
      '港澳台证件',
      '护照',
    ])
    expect(service.getAllowedDocuments('china-macao').map((document) => document.label)).toEqual([
      '港澳台证件',
      '护照',
    ])
    expect(service.getAllowedDocuments('china-taiwan').map((document) => document.label)).toEqual([
      '港澳台证件',
      '护照',
    ])
  })

  it('builds a validation message for invalid selections', () => {
    expect(
      service.validateSelection({
        nationalityId: 'china-mainland',
        documentTypeId: 'passport',
        phase: 'change',
      }),
    ).toEqual({
      valid: false,
      allowedDocumentTypeIds: ['resident-id', 'military-id'],
      message: '中华人民共和国不能选择“护照”，请改选：居民身份证、军人证。',
    })
  })

  it('accepts valid foreign selections', () => {
    expect(
      service.validateSelection({
        nationalityId: 'foreign',
        documentTypeId: 'permanent-residence-id',
        phase: 'submit',
      }),
    ).toEqual({
      valid: true,
      allowedDocumentTypeIds: ['passport', 'permanent-residence-id'],
    })
  })
})
