import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark";

export type ThemeState = {
  mode: ThemeMode;
  hydrated: boolean;
};

const initialState: ThemeState = {
  mode: "light",
  hydrated: false,
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    hydrateTheme(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      state.hydrated = true;
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      state.hydrated = true;
    },
    toggleTheme(state) {
      state.mode = state.mode === "dark" ? "light" : "dark";
      state.hydrated = true;
    },
  },
});

export const { hydrateTheme, setTheme, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
