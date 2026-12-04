import { createContext } from 'react'
import { AnyAbility } from '@casl/ability'
import { AbilityProvider, Can } from '@casl/react'

export const AbilityContext = createContext<AnyAbility>(undefined!)
export { AbilityProvider }

export default Can
