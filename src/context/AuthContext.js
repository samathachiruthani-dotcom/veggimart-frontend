import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  // ✅ Always start fresh — no localStorage read on refresh
  const [user, setUser] = useState(null);

  const login = (userData) => {
    setUser(userData);
    // ✅ Removed localStorage.setItem — session only, clears on refresh
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vm_user'); // clean up any old saved data
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);