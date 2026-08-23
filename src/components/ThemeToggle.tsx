import { useTranslation } from 'react-i18next'
import { IconButton } from '@/components/ui/IconButton'
import { MoonIcon, SunIcon } from '@/components/ui/Icon'
import { useTheme } from '@/lib/useTheme'

/**
 * The theme switch.
 *
 * It shows the theme it will give you, not the one you are in. Both readings
 * are defensible and people are split on it, so the label decides rather than
 * the icon: the accessible name is "Switch to dark theme", and the icon is the
 * moon that goes with that sentence.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const { t } = useTranslation()
  const label = theme === 'dark' ? t('theme.toLight') : t('theme.toDark')

  return (
    <IconButton label={label} onClick={toggle} className={className}>
      {theme === 'dark' ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
    </IconButton>
  )
}
