import { act, renderHook } from '@testing-library/react'
import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import en from '@/i18n/locales/en.json'
import { useForm } from './useForm'
import { all, integerInRange, required } from './validation'

/**
 * Initialised with the real `en.json`, not a stub.
 *
 * That is deliberate and it buys a second test for free: the assertions below
 * read as English sentences, and every one of them only passes if the key the
 * rule returned actually exists in the locale file. A rule pointing at a key
 * nobody wrote would render as `validation.whatever` and fail here, which is
 * the failure mode a hand-written stub would hide.
 */
beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    resources: { en: { translation: en } },
    interpolation: { escapeValue: false },
  })
})

const submitEvent = () => ({ preventDefault: () => {} }) as React.FormEvent

function setup(onSubmit = vi.fn()) {
  return renderHook(() =>
    useForm({
      initial: { name: '', count: '' },
      rules: {
        name: required('fields.name'),
        count: all(required('fields.generic'), integerInRange(1, 10, 'fields.generic')),
      },
      onSubmit,
    }),
  )
}

describe('when a field is being filled in', () => {
  it('says nothing until it loses focus', () => {
    // Checking on every keystroke is how a form ends up shouting at someone
    // mid-word, before they could possibly have finished.
    const { result } = setup()

    act(() => result.current.setField('name', 'A'))

    expect(result.current.errors.name).toBeUndefined()
  })

  it('checks it on blur', () => {
    const { result } = setup()

    act(() => result.current.blurField('name'))

    expect(result.current.errors.name).toBe('Your name is required')
  })
})

describe('once a field is complaining', () => {
  it('clears the message the moment it is fixed', () => {
    const { result } = setup()
    act(() => result.current.blurField('name'))

    act(() => result.current.setField('name', 'Physics'))

    // Waiting for another blur would leave a stale message on a valid field.
    expect(result.current.errors.name).toBeUndefined()
  })

  it('keeps complaining while it is still wrong', () => {
    const { result } = setup()
    act(() => result.current.setField('count', '99'))
    act(() => result.current.blurField('count'))

    act(() => result.current.setField('count', '98'))

    expect(result.current.errors.count).toBe('This field must be at most 10')
  })
})

describe('submitting', () => {
  it('flags every failing field at once', async () => {
    const onSubmit = vi.fn()
    const { result } = setup(onSubmit)

    await act(async () => result.current.handleSubmit(submitEvent()))

    expect(result.current.errors).toEqual({
      name: 'Your name is required',
      count: 'This field is required',
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('hands over the values when everything passes', async () => {
    const onSubmit = vi.fn()
    const { result } = setup(onSubmit)
    act(() => result.current.setField('name', 'Physics'))
    act(() => result.current.setField('count', '4'))

    await act(async () => result.current.handleSubmit(submitEvent()))

    expect(onSubmit).toHaveBeenCalledWith({ name: 'Physics', count: '4' })
  })

  it('reports a failed request without blaming a field', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Subject not found'))
    const { result } = setup(onSubmit)
    act(() => result.current.setField('name', 'Physics'))
    act(() => result.current.setField('count', '4'))

    await act(async () => result.current.handleSubmit(submitEvent()))

    // The failure belongs to the form, not to any one input.
    expect(result.current.formError).toBe('Subject not found')
    expect(result.current.errors).toEqual({})
  })

  it('stops submitting when the request settles', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('nope'))
    const { result } = setup(onSubmit)
    act(() => result.current.setField('name', 'Physics'))
    act(() => result.current.setField('count', '4'))

    await act(async () => result.current.handleSubmit(submitEvent()))

    // A button left spinning after a failure is a form nobody can retry.
    expect(result.current.submitting).toBe(false)
  })
})

describe('cross-field rules', () => {
  it('run on submit and can flag a field of their own', async () => {
    const onSubmit = vi.fn()
    const { result } = renderHook(() =>
      useForm({
        initial: { password: '', confirmation: '' },
        rules: { password: required(), confirmation: required() },
        validateAll: (values) =>
          values.password === values.confirmation
            ? {}
            : { confirmation: { key: 'validation.passwordsDoNotMatch' } },
        onSubmit,
      }),
    )
    act(() => result.current.setField('password', 'abcd1234'))
    act(() => result.current.setField('confirmation', 'different'))

    await act(async () => result.current.handleSubmit(submitEvent()))

    expect(result.current.errors.confirmation).toBe('The passwords do not match')
    expect(onSubmit).not.toHaveBeenCalled()
  })
})

describe('choice fields', () => {
  it('validate as soon as one is picked', () => {
    // A calendar day or a listbox option has no later blur to wait for, and
    // waiting would leave a stale message under a field already corrected.
    const { result } = setup()
    act(() => result.current.blurField('count'))
    expect(result.current.errors.count).toBe('This field is required')

    act(() => result.current.commitField('count', '5'))

    expect(result.current.errors.count).toBeUndefined()
    expect(result.current.values.count).toBe('5')
  })
})
