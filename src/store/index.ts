import {configureStore} from '@reduxjs/toolkit';
import appReducer from './slices/appSlice';
import transactionReducer from './slices/transactionSlice';

export const store = configureStore({
  reducer: {
    app: appReducer,
    transactions: transactionReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
