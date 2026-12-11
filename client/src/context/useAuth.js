import { createContext, useContext } from 'react';

// Kept apart from AuthContext.jsx: a file that exports a component should
// export only components, otherwise Vite's fast refresh reloads the whole page.
export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}
