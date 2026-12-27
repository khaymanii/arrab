import { configureStore } from "@reduxjs/toolkit";

import themeReducer from "./themeSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      theme: themeReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
