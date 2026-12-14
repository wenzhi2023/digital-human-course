import {createContext,useContext} from 'react';
/** Opening shots start populated; later shots retain their authored reveal timings. */
export const OpeningContext=createContext(false);
export const useOpening=()=>useContext(OpeningContext);
