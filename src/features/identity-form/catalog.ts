import type { DocumentDefinition, NationalityDefinition } from './types'

export const documentCatalog: DocumentDefinition[] = [
  { id: 'resident-id', label: '居民身份证' },
  { id: 'passport', label: '护照' },
  { id: 'military-id', label: '军人证' },
  { id: 'hk-macao-taiwan-document', label: '港澳台证件' },
  { id: 'permanent-residence-id', label: '外国人永久居留身份证' },
]

export const nationalityCatalog: NationalityDefinition[] = [
  {
    id: 'china-mainland',
    label: '中华人民共和国',
    description: '适用于中国内地居民',
    policyId: 'mainland-policy',
  },
  {
    id: 'china-hong-kong',
    label: '中国香港',
    description: '适用于香港特别行政区居民',
    policyId: 'greater-china-policy',
  },
  {
    id: 'china-macao',
    label: '中国澳门',
    description: '适用于澳门特别行政区居民',
    policyId: 'greater-china-policy',
  },
  {
    id: 'china-taiwan',
    label: '中国台湾',
    description: '适用于台湾地区居民',
    policyId: 'greater-china-policy',
  },
  {
    id: 'foreign',
    label: '其他外籍（如美国等）',
    description: '适用于非中国籍人士',
    policyId: 'foreign-policy',
  },
]
