import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface RouterContextType {
  currentPath: string;
  navigate: (path: string) => void;
  getParam: (key: string) => string | null;
}

const RouterContext = createContext<RouterContextType | null>(null);

export function useNavigate() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useNavigate must be used within Router');
  }
  return context.navigate;
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within Router');
  }
  return context;
}

interface RouterProps {
  children: ReactNode;
}

export function Router({ children }: RouterProps) {
  const [currentPath, setCurrentPath] = useState(window.location.pathname + window.location.search);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname + window.location.search);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const getParam = (key: string): string | null => {
    const params = new URLSearchParams(window.location.search);
    return params.get(key);
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigate, getParam }}>
      {children}
    </RouterContext.Provider>
  );
}

interface RouteProps {
  path: string;
  children: ReactNode;
}

export function Route({ path, children }: RouteProps) {
  const { currentPath } = useRouter();
  
  // Simple path matching
  const pathWithoutQuery = currentPath.split('?')[0];
  
  // Handle dynamic routes like /room/:id
  const pathPattern = path.replace(/:[^/]+/g, '([^/]+)');
  const regex = new RegExp(`^${pathPattern}$`);
  
  if (regex.test(pathWithoutQuery)) {
    return <>{children}</>;
  }
  
  return null;
}
