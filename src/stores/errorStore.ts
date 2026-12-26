import { create } from 'zustand';

export interface errorState {
  serverMessage: string;
  isLoading:boolean;

  setServerMessage: (message: string) => void;
  setIsLoading: (isLoading: boolean) => void;  
}

export const useErrorStore = create<errorState>()((set) => ({
  serverMessage: "",
  isLoading:false,
  setServerMessage: (message) => set({ serverMessage: message }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));
