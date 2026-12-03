
import { configureStore } from "@reduxjs/toolkit";

import productSlice from "./slice/ProductListSlice";
import cartReducer from "./slice/CartSlice";
import authReducer from "./slice/AuthSlice";
import orderReducer from "./slice/OrderSlice";
import compareReducer from "./slice/CompareSlice";
import wishlistReducer from "./slice/WishlistSlice";

import { saveToStorage } from "../utils/storage";

export const store = configureStore({
    reducer: {
        products: productSlice,
        cart: cartReducer,
        auth: authReducer,
        orders: orderReducer,
        compare: compareReducer,
        wishlist: wishlistReducer,
    },
});

store.subscribe(() => {
    const state = store.getState();

    saveToStorage("cart", state.cart.items);
    saveToStorage("orders", state.orders.orders);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
