import { createContext } from "react";

// Kept separate from the provider so React Fast Refresh can reload the
// component module without invalidating the context object.
const ThemeContext = createContext(null);

export { ThemeContext };
