import type userEvent from '@testing-library/user-event'
import type {userEvent as namedUserEvent} from '@testing-library/user-event'

export type DefaultUser = ReturnType<typeof userEvent.setup>
export type NamedUser = ReturnType<typeof namedUserEvent.setup>
