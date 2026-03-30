import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

import App from '../App.vue'

describe('App', () => {
  it('renders all document types in the selector', () => {
    const wrapper = mount(App)
    const documentOptions = wrapper
      .get('select[name="documentType"]')
      .findAll('option')
      .map((option) => option.text())

    expect(wrapper.text()).toContain('国籍与证件类型')
    expect(wrapper.text()).toContain('中华人民共和国')
    expect(documentOptions).toEqual([
      '居民身份证',
      '护照',
      '军人证',
      '港澳台证件',
      '外国人永久居留身份证',
    ])
  })

  it('alerts and keeps the previous document when an invalid document is selected', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const wrapper = mount(App)
    const documentTypeSelect = wrapper.get('select[name="documentType"]')

    await documentTypeSelect.setValue('passport')

    expect(alertSpy).toHaveBeenCalledWith('中华人民共和国不能选择“护照”，请改选：居民身份证、军人证。')
    expect((documentTypeSelect.element as HTMLSelectElement).value).toBe('resident-id')
    expect(wrapper.text()).toContain('居民身份证')

    alertSpy.mockRestore()
  })

  it('allows nationality change and updates the helper text for the new rule set', async () => {
    const wrapper = mount(App)
    const nationalitySelect = wrapper.get('select[name="nationality"]')

    await nationalitySelect.setValue('foreign')

    expect((nationalitySelect.element as HTMLSelectElement).value).toBe('foreign')
    expect(wrapper.text()).toContain('当前国籍可选：护照、外国人永久居留身份证')
  })

  it('blocks submit when the selected document does not match the nationality', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const wrapper = mount(App)
    const nationalitySelect = wrapper.get('select[name="nationality"]')
    const form = wrapper.get('form')

    await nationalitySelect.setValue('china-hong-kong')
    await form.trigger('submit')

    expect(alertSpy).toHaveBeenCalledWith('中国香港不能选择“居民身份证”，请改选：港澳台证件、护照。')

    alertSpy.mockRestore()
  })

  it('submits successfully when the selected document matches the nationality', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const wrapper = mount(App)
    const nationalitySelect = wrapper.get('select[name="nationality"]')
    const documentTypeSelect = wrapper.get('select[name="documentType"]')
    const form = wrapper.get('form')

    await nationalitySelect.setValue('china-hong-kong')
    await documentTypeSelect.setValue('hk-macao-taiwan-document')
    await form.trigger('submit')

    expect(alertSpy).toHaveBeenCalledWith(
      '已选择国籍：中国香港\n已选择证件类型：港澳台证件',
    )

    alertSpy.mockRestore()
  })
})
