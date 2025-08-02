import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/contexts/ThemeContext"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark')
    } else if (theme === 'dark') {
      setTheme('system')
    } else {
      setTheme('light')
    }
  }

  const getIcon = () => {
    if (theme === 'dark') {
      return <Moon className="h-4 w-4" />
    }
    if (theme === 'light') {
      return <Sun className="h-4 w-4" />
    }
    // System theme - show based on actual preference
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    return isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      className="h-8 w-8 p-0"
      title={`Current theme: ${theme}`}
      data-testid="theme-toggle"
    >
      {getIcon()}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}