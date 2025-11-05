/* eslint-disable react/prop-types */
// contexts/LinkPreviewsContext.js
import { createContext, useContext, useState } from 'react';

const LinkPreviewsContext = createContext();

export const LinkPreviewsProvider = ({ children }) => {
  const [previewsCache, setPreviewsCache] = useState({});

  const addPreviewToCache = (url, data) => {
    setPreviewsCache(prev => ({
      ...prev,
      [url]: data
    }));
  };

  const getPreviewFromCache = (url) => {
    return previewsCache[url];
  };

  return (
    <LinkPreviewsContext.Provider value={{ addPreviewToCache, getPreviewFromCache }}>
      {children}
    </LinkPreviewsContext.Provider>
  );
};


export const useLinkPreviews = () => useContext(LinkPreviewsContext);