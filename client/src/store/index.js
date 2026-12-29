import { configureStore } from '@reduxjs/toolkit';
import authReducer, { logout } from './authSlice';
import cartReducer from './cartSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    ui: uiReducer,
  },
});

if (typeof window !== 'undefined') {
  window.addEventListener('al:unauthorized', () => {
    store.dispatch(logout());
  });
}
