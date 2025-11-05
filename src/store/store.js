import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; 
import authReducer from "./reducers/authSlice";
import collaboratorsReducer from "./reducers/collaboratorsSlice";
import { chatApi } from "../store/reducers/apiSlice";
import {adsMetricsApi} from '../store/reducers/adsMetrics'

// Configuración de Redux Persist
const persistConfig = {
  key: "auth", 
  storage, 
  whitelist: ["token", "userId"], 
};


const persistedAuthReducer = persistReducer(persistConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    collaborators: collaboratorsReducer,
    [chatApi.reducerPath]: chatApi.reducer,
    [adsMetricsApi.reducerPath]: adsMetricsApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'persist/REGISTER'],
      },
    }).concat(chatApi.middleware).concat(adsMetricsApi.middleware),
});


export const persistor = persistStore(store);