import { useTranslation } from 'react-i18next'
import { CheckIcon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { iconUrl } from '../types'
import type { SubjectColor, SubjectIcon } from '../types'

type AppearancePickerProps = {
  icons: SubjectIcon[]
  colors: SubjectColor[]
  loading: boolean
  iconId: string | null
  colorId: string | null
  onIconChange: (id: string | null) => void
  onColorChange: (id: string | null) => void
}

/**
 * How the subject looks in a list of subjects.
 *
 * Both catalogues are seeded and global, so this picks from them rather than
 * offering a colour wheel: the point is a subject that is recognisable at a
 * glance among a dozen others, not free-form design.
 *
 * Picking the same entry again clears it. There is no separate "none" button
 * to hunt for, and neither field is required.
 */
export function AppearancePicker({
  icons,
  colors,
  loading,
  iconId,
  colorId,
  onIconChange,
  onColorChange,
}: AppearancePickerProps) {
  const { t } = useTranslation()
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="rounded-control h-9" />
        <Skeleton className="rounded-control h-20" />
      </div>
    )
  }

  const selectedColor = colors.find((color) => color.id === colorId)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-neutral-500">
          Colour:
          {selectedColor && (
            <span className="ml-1 text-neutral-400">{selectedColor.name}</span>
          )}
        </p>

        <div className="flex flex-wrap gap-2">
          {colors.map((color) => {
            const active = color.id === colorId
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => onColorChange(active ? null : color.id)}
                aria-pressed={active}
                aria-label={color.name}
                title={color.name}
                style={{ backgroundColor: color.hex }}
                className={`grid size-8 place-items-center rounded-full transition ${
                  active ? 'ring-2 ring-neutral-800 ring-offset-2' : 'hover:scale-110'
                }`}
              >
                {active && <CheckIcon className="size-4 text-neutral-800" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-neutral-500">{t('catalogs.iconLabel')}</p>

        <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
          {icons.map((icon) => {
            const active = icon.id === iconId
            return (
              <button
                key={icon.id}
                type="button"
                onClick={() => onIconChange(active ? null : icon.id)}
                aria-pressed={active}
                aria-label={icon.name}
                title={icon.name}
                className={`rounded-control grid aspect-square place-items-center p-1.5 transition ${
                  active
                    ? 'bg-brand-100 ring-brand-500 ring-2'
                    : 'bg-surface-muted hover:bg-brand-50'
                }`}
              >
                <img src={iconUrl(icon.filePath)} alt="" className="size-6" />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
