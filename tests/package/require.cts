import type * as userEvent from '@testing-library/user-event'

export type DefaultUser = ReturnType<typeof userEvent.default.setup>
export type NamedUser = ReturnType<typeof userEvent.userEvent.setup>
