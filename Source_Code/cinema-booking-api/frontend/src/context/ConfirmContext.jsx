import { createContext, useCallback, useContext, useState } from 'react';
import Modal, { ModalHead } from '../components/Modal';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null); // { message, confirmLabel, resolve }

  const confirm = useCallback((message, confirmLabel = 'Xác nhận') => {
    return new Promise((resolve) => setState({ message, confirmLabel, resolve }));
  }, []);

  const finish = (yes) => {
    state?.resolve(yes);
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <Modal small onClose={() => finish(false)}>
          <ModalHead title="Xác nhận" onClose={() => finish(false)} />
          <div className="modal-body"><p className="modal-text">{state.message}</p></div>
          <div className="modal-foot">
            <button type="button" className="btn" onClick={() => finish(false)}>Hủy</button>
            <button type="button" className="btn btn-danger" onClick={() => finish(true)}>{state.confirmLabel}</button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
