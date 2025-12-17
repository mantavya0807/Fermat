import { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from 'react';
import type { Product } from '../types';

// Types
export interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreState {
  cart: CartItem[];
  saved: string[]; // product IDs
  isCartOpen: boolean;
}

interface StoreContextValue extends StoreState {
  // Cart actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Saved actions
  toggleSaved: (productId: string) => void;
  isSaved: (productId: string) => boolean;
  
  // Cart drawer
  openCart: () => void;
  closeCart: () => void;
  
  // Computed values
  cartTotal: number;
  cartCount: number;
  savedCount: number;
}

// Action types
type StoreAction =
  | { type: 'ADD_TO_CART'; product: Product; quantity: number }
  | { type: 'REMOVE_FROM_CART'; productId: string }
  | { type: 'UPDATE_QUANTITY'; productId: string; quantity: number }
  | { type: 'CLEAR_CART' }
  | { type: 'TOGGLE_SAVED'; productId: string }
  | { type: 'OPEN_CART' }
  | { type: 'CLOSE_CART' }
  | { type: 'LOAD_STATE'; state: Partial<StoreState> };

// LocalStorage keys
const CART_STORAGE_KEY = 'ecommerce-cart';
const SAVED_STORAGE_KEY = 'ecommerce-saved';

// Load initial state from localStorage
function loadFromStorage(): Partial<StoreState> {
  try {
    const cartData = localStorage.getItem(CART_STORAGE_KEY);
    const savedData = localStorage.getItem(SAVED_STORAGE_KEY);
    
    return {
      cart: cartData ? JSON.parse(cartData) : [],
      saved: savedData ? JSON.parse(savedData) : [],
    };
  } catch {
    return { cart: [], saved: [] };
  }
}

// Initial state
const initialState: StoreState = {
  cart: [],
  saved: [],
  isCartOpen: false,
  ...loadFromStorage(),
};

// Reducer
function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingIndex = state.cart.findIndex(
        item => item.product.id === action.product.id
      );
      
      if (existingIndex >= 0) {
        // Update quantity if already in cart
        const newCart = [...state.cart];
        newCart[existingIndex] = {
          ...newCart[existingIndex],
          quantity: newCart[existingIndex].quantity + action.quantity,
        };
        return { ...state, cart: newCart, isCartOpen: true };
      }
      
      // Add new item
      return {
        ...state,
        cart: [...state.cart, { product: action.product, quantity: action.quantity }],
        isCartOpen: true,
      };
    }
    
    case 'REMOVE_FROM_CART': {
      return {
        ...state,
        cart: state.cart.filter(item => item.product.id !== action.productId),
      };
    }
    
    case 'UPDATE_QUANTITY': {
      if (action.quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter(item => item.product.id !== action.productId),
        };
      }
      
      return {
        ...state,
        cart: state.cart.map(item =>
          item.product.id === action.productId
            ? { ...item, quantity: action.quantity }
            : item
        ),
      };
    }
    
    case 'CLEAR_CART': {
      return { ...state, cart: [] };
    }
    
    case 'TOGGLE_SAVED': {
      const isSaved = state.saved.includes(action.productId);
      return {
        ...state,
        saved: isSaved
          ? state.saved.filter(id => id !== action.productId)
          : [...state.saved, action.productId],
      };
    }
    
    case 'OPEN_CART': {
      return { ...state, isCartOpen: true };
    }
    
    case 'CLOSE_CART': {
      return { ...state, isCartOpen: false };
    }
    
    case 'LOAD_STATE': {
      return { ...state, ...action.state };
    }
    
    default:
      return state;
  }
}

// Context
const StoreContext = createContext<StoreContextValue | null>(null);

// Provider
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, initialState);
  
  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage:', e);
    }
  }, [state.cart]);
  
  // Persist saved items to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(state.saved));
    } catch (e) {
      console.error('Failed to save wishlist to localStorage:', e);
    }
  }, [state.saved]);
  
  // Actions
  const addToCart = useCallback((product: Product, quantity = 1) => {
    dispatch({ type: 'ADD_TO_CART', product, quantity });
  }, []);
  
  const removeFromCart = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', productId });
  }, []);
  
  const updateQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', productId, quantity });
  }, []);
  
  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);
  
  const toggleSaved = useCallback((productId: string) => {
    dispatch({ type: 'TOGGLE_SAVED', productId });
  }, []);
  
  const isSaved = useCallback((productId: string) => {
    return state.saved.includes(productId);
  }, [state.saved]);
  
  const openCart = useCallback(() => {
    dispatch({ type: 'OPEN_CART' });
  }, []);
  
  const closeCart = useCallback(() => {
    dispatch({ type: 'CLOSE_CART' });
  }, []);
  
  // Computed values
  const cartTotal = state.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  
  const cartCount = state.cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  
  const savedCount = state.saved.length;
  
  const value: StoreContextValue = {
    ...state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleSaved,
    isSaved,
    openCart,
    closeCart,
    cartTotal,
    cartCount,
    savedCount,
  };
  
  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

// Hook
export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}

