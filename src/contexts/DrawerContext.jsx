/* eslint-disable react/prop-types */

import { createContext, useContext, useState } from 'react';

const DrawerContext = createContext();

export const DrawerProvider = ({ children }) => {
  const [anyDrawerOpen, setAnyDrawerOpen] = useState(false);
  
  return (
    <DrawerContext.Provider value={{ anyDrawerOpen, setAnyDrawerOpen }}>
      {children}
    </DrawerContext.Provider>
  );
};

export const useDrawer = () => useContext(DrawerContext);