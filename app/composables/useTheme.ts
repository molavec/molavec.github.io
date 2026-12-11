export type Theme = 'light' | 'dark'

export function useTheme() {
  const theme = useState<Theme>('theme', () => 'light')

  if (import.meta.client) {
    onMounted(() => {
      const current = document.documentElement.getAttribute('data-theme')
      theme.value = current === 'dark' ? 'dark' : 'light'
    })
  }

  function setTheme(value: Theme) {
    theme.value = value
    document.documentElement.setAttribute('data-theme', value)
    localStorage.setItem('theme', value)
  }

  const toggle = () => setTheme(theme.value === 'dark' ? 'light' : 'dark')

  return { theme, setTheme, toggle }
}
