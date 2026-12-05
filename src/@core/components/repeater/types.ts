// ** React Imports
import { ElementType, ReactNode } from 'react'

export type RepeaterProps = {
  count: number
  children(i: number): ReactNode
  tag?: ElementType
}
