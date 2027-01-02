import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { parseUnits, UNIT_STORAGE_KEY, type UnitSystem } from './units';
const UnitsContext = createContext<{units: UnitSystem; setUnits: (value: UnitSystem) => void; storageFailed: boolean}>({units:'imperial',setUnits:()=>{},storageFailed:false});
export const useUnits = () => useContext(UnitsContext);
export function UnitsProvider({children}: {children:ReactNode}) {
  const [units,setUnits]=useState<UnitSystem>(()=>{try{return parseUnits(localStorage.getItem(UNIT_STORAGE_KEY));}catch{return 'imperial';}});
  const [storageFailed,setStorageFailed]=useState(false);
  useEffect(()=>{try{localStorage.setItem(UNIT_STORAGE_KEY,units);setStorageFailed(false);}catch{setStorageFailed(true);}},[units]);
  return <UnitsContext.Provider value={{units,setUnits,storageFailed}}>{children}</UnitsContext.Provider>;
}
