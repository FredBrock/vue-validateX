<script setup lang="ts">
import { computed, reactive } from 'vue'

import { identityFormService } from './features/identity-form/service'
import type { DocumentTypeId, NationalityId, ValidationPhase } from './features/identity-form/types'

const nationalityOptions = identityFormService.getAllNationalities()
const documentOptions = identityFormService.getAllDocuments()
const defaultSelection = identityFormService.getDefaultSelection()

const form = reactive({
  nationality: defaultSelection.nationalityId,
  documentType: defaultSelection.documentTypeId,
})

const selectedNationality = computed(() => identityFormService.getNationality(form.nationality))
const selectedDocument = computed(() => identityFormService.getDocument(form.documentType))
const allowedDocuments = computed(() => identityFormService.getAllowedDocuments(form.nationality))
const allowedDocumentLabels = computed(() => allowedDocuments.value.map((option) => option.label).join('、'))

function validateSelection(documentTypeId: DocumentTypeId, phase: ValidationPhase) {
  return identityFormService.validateSelection({
    nationalityId: form.nationality,
    documentTypeId,
    phase,
  })
}

function handleNationalityChange(event: Event) {
  const target = event.target as HTMLSelectElement
  form.nationality = target.value as NationalityId
}

function handleDocumentChange(event: Event) {
  const target = event.target as HTMLSelectElement
  const nextDocumentType = target.value as DocumentTypeId
  const validation = validateSelection(nextDocumentType, 'change')

  if (!validation.valid) {
    window.alert(validation.message)
    target.value = form.documentType
    return
  }

  form.documentType = nextDocumentType
}

function handleSubmit() {
  const validation = validateSelection(form.documentType, 'submit')

  if (!validation.valid) {
    window.alert(validation.message)
    return
  }

  window.alert(`已选择国籍：${selectedNationality.value.label}\n已选择证件类型：${selectedDocument.value.label}`)
}
</script>

<template>
  <main class="page-shell">
    <section class="form-card">
      <p class="eyebrow">身份信息表单</p>
      <h1>国籍与证件类型</h1>
      <p class="intro">证件类型会完整展示；选择证件时会按当前国籍规则即时校验，提交时也会再次校验。</p>

      <form class="identity-form" @submit.prevent="handleSubmit">
        <label class="field">
          <span>国籍</span>
          <select :value="form.nationality" name="nationality" @change="handleNationalityChange">
            <option
              v-for="option in nationalityOptions"
              :key="option.id"
              :value="option.id"
            >
              {{ option.label }}
            </option>
          </select>
          <small>{{ selectedNationality.description }}</small>
        </label>

        <label class="field">
          <span>证件类型</span>
          <select :value="form.documentType" name="documentType" @change="handleDocumentChange">
            <option
              v-for="option in documentOptions"
              :key="option.id"
              :value="option.id"
            >
              {{ option.label }}
            </option>
          </select>
          <small>当前国籍可选：{{ allowedDocumentLabels }}</small>
        </label>

        <section class="summary" aria-live="polite">
          <div>
            <strong>已选国籍</strong>
            <p>{{ selectedNationality.label }}</p>
          </div>
          <div>
            <strong>已选证件</strong>
            <p>{{ selectedDocument.label }}</p>
          </div>
        </section>

        <button type="submit">提交</button>
      </form>
    </section>
  </main>
</template>

<style scoped>
:global(body) {
  margin: 0;
  font-family: 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  color: #14213d;
  background:
    radial-gradient(circle at top, rgba(163, 230, 53, 0.28), transparent 28%),
    linear-gradient(135deg, #fff9e6 0%, #eef6ff 48%, #f8fbff 100%);
}

:global(*) {
  box-sizing: border-box;
}

.page-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
}

.form-card {
  width: min(100%, 560px);
  padding: 32px;
  border: 1px solid rgba(20, 33, 61, 0.12);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  box-shadow: 0 24px 80px rgba(20, 33, 61, 0.12);
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #6b7a99;
}

h1 {
  margin: 0;
  font-size: clamp(30px, 6vw, 42px);
  line-height: 1.05;
}

.intro {
  margin: 12px 0 0;
  color: #52607a;
  line-height: 1.6;
}

.identity-form {
  margin-top: 28px;
  display: grid;
  gap: 20px;
}

.field {
  display: grid;
  gap: 8px;
}

.field span {
  font-weight: 700;
}

.field select {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #cfd8e8;
  border-radius: 14px;
  font-size: 16px;
  color: inherit;
  background: #fff;
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease,
    transform 160ms ease;
}

.field select:focus {
  outline: none;
  border-color: #ff8c42;
  box-shadow: 0 0 0 4px rgba(255, 140, 66, 0.15);
  transform: translateY(-1px);
}

.field small {
  color: #6b7a99;
}

.summary {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 18px;
  border-radius: 18px;
  background: linear-gradient(135deg, #14213d 0%, #24457a 100%);
  color: #fff;
}

.summary strong {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.72);
}

.summary p {
  margin: 0;
  font-size: 18px;
}

button {
  border: 0;
  border-radius: 999px;
  padding: 14px 18px;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #ff8c42 0%, #ff5f6d 100%);
  cursor: pointer;
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;
}

button:hover {
  transform: translateY(-1px);
  box-shadow: 0 16px 28px rgba(255, 95, 109, 0.22);
}

button:active {
  transform: translateY(0);
}

@media (max-width: 640px) {
  .form-card {
    padding: 24px;
    border-radius: 20px;
  }

  .summary {
    grid-template-columns: 1fr;
  }
}
</style>
