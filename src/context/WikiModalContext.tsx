import React, { createContext, useContext, useState } from 'react';
import { MoveDetailModal } from '../components/common/MoveDetailModal';

interface WikiModalContextValue {
  openMoveModal: (moveIdOrName: number | string) => void;
  closeMoveModal: () => void;
}

const WikiModalContext = createContext<WikiModalContextValue>({
  openMoveModal: () => {},
  closeMoveModal: () => {},
});

export const useWikiModal = () => useContext(WikiModalContext);

export const WikiModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [moveTarget, setMoveTarget] = useState<number | string | null>(null);

  const openMoveModal = (moveIdOrName: number | string) => {
    setMoveTarget(moveIdOrName);
  };

  const closeMoveModal = () => {
    setMoveTarget(null);
  };

  return (
    <WikiModalContext.Provider value={{ openMoveModal, closeMoveModal }}>
      {children}
      {moveTarget !== null && (
        <MoveDetailModal moveIdOrName={moveTarget} onClose={closeMoveModal} />
      )}
    </WikiModalContext.Provider>
  );
};
