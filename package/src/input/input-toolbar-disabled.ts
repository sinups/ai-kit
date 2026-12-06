import { createContext, useContext } from 'react';

export const InputToolbarDisabledContext = createContext(false);

/** The control's own `disabled` when it is set, otherwise whether the enclosing `InputBar` is disabled */
export function useInputToolbarDisabled(disabled?: boolean): boolean {
  const inherited = useContext(InputToolbarDisabledContext);
  return disabled ?? inherited;
}
