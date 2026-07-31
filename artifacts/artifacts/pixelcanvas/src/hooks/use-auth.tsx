import React, { createContext, useContext, useEffect } from 'react';
import { useGetCurrentUser, useLogoutUser, getGetCurrentUserQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';

interface AuthContextType {
  user: ReturnType<typeof useGetCurrentUser>['data'] | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  token: string | null;
  setToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  // We manage the token in localStorage
  const [token, setTokenState] = React.useState<string | null>(() => localStorage.getItem('token'));

  const setToken = (newToken: string | null) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
    } else {
      localStorage.removeItem('token');
    }
    setTokenState(newToken);
  };

  const { data: user, isLoading } = useGetCurrentUser({
    query: {
      enabled: !!token,
      queryKey: getGetCurrentUserQueryKey(),
      retry: false,
    }
  });

  const logoutMutation = useLogoutUser();

  const logout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        setToken(null);
        queryClient.setQueryData(getGetCurrentUserQueryKey(), null);
        setLocation('/');
      }
    });
  };

  // Setup generic fetch interceptor if needed, or just let customFetch handle it 
  // if it's already configured to read localStorage. For this scaffold, we assume 
  // customFetch reads 'token' from localStorage, or we can manually set it.
  
  // Actually, we must ensure customFetch uses this token. In many setups it does.
  // But we provide it via context anyway.

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        isAuthenticated: !!user,
        logout,
        token,
        setToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
