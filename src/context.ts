import { createContext, useContext } from 'react'
import { translator, type Film } from './model'

export type Selection = { items: Film[]; label: string }
export type Story = ReturnType<typeof translator> & {
  browse: (items?: Film[], label?: string) => void
  detail: (film: Film) => void
  play: () => void
  pause: () => void
  replay: () => void
  program: (night: number) => void
  quiz: () => void
}
export const StoryContext = createContext<Story | null>(null)
export function useStory() {
  const story = useContext(StoryContext)
  if (!story) throw new Error('Missing story context')
  return story
}
