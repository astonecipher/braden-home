import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  LocalBusinessRepository,
  initialState,
  type BusinessRepository,
} from "./repository";
import type { DemoState } from "./domain";
type Store = {
  state: DemoState;
  update: (change: (current: DemoState) => DemoState) => boolean;
  reset: () => boolean;
  error: string;
  clearError: () => void;
};
const Context = createContext<Store | null>(null);
export function StoreProvider({
  children,
  repository,
}: {
  children: ReactNode;
  repository?: BusinessRepository;
}) {
  const [repo] = useState(() => {
    if (repository) return repository;
    try {
      return new LocalBusinessRepository(window.localStorage);
    } catch {
      return new LocalBusinessRepository({
        getItem: () => null,
        setItem: () => {
          throw new Error("Storage unavailable");
        },
        removeItem: () => {
          throw new Error("Storage unavailable");
        },
      });
    }
  });
  const [state, setState] = useState(() => {
    try {
      return repo.load();
    } catch {
      return initialState();
    }
  });
  const current = useRef(state);
  const [error, setError] = useState("");
  function update(change: (s: DemoState) => DemoState) {
    try {
      const next = change(current.current);
      repo.save(next);
      current.current = next;
      setState(next);
      setError("");
      return true;
    } catch {
      setError(
        "Unable to save in this browser. Remove large photos or clear space and try again. Your previous data is unchanged.",
      );
      return false;
    }
  }
  function reset() {
    try {
      const next = repo.reset();
      current.current = next;
      setState(next);
      setError("");
      return true;
    } catch {
      setError("Unable to reset local data.");
      return false;
    }
  }
  return (
    <Context.Provider
      value={{ state, update, reset, error, clearError: () => setError("") }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const data = useContext(Context);
  if (!data) throw new Error("StoreProvider missing");
  return data;
}
