import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { LineLimitedText } from "./components/LineLimitedBlock";

const ModalContext = createContext(null);
const messageLines = (message) => (String(message || "").length <= 32 ? 1 : 2);

export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null);

  const showAlert = useCallback(
    (message) => new Promise((resolve) => setModal({ message, type: "alert", resolve })),
    []
  );
  const showConfirm = useCallback(
    (message) => new Promise((resolve) => setModal({ message, type: "confirm", resolve })),
    []
  );

  function close(result) {
    if (modal) modal.resolve(result);
    setModal(null);
  }

  useEffect(() => {
    if (!modal) return;
    const onKey = (e) => {
      if (e.key === "Escape") { modal.resolve(false); setModal(null); }
      if (e.key === "Enter" && modal.type === "alert") { modal.resolve(true); setModal(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {modal && createPortal(
        <div className="blitz-overlay" onClick={() => close(modal.type !== "confirm")}>
          <div className="blitz-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380 }}>
            <LineLimitedText as="p" className="blitz-modal__message" lines={messageLines(modal.message)}>{modal.message}</LineLimitedText>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {modal.type === "confirm" ? (
                <>
                  <button className="blitz-btn blitz-btn--primary blitz-btn--block" onClick={() => close(true)}>Да</button>
                  <button className="blitz-btn blitz-btn--block" onClick={() => close(false)}>Отмена</button>
                </>
              ) : (
                <button className="blitz-btn blitz-btn--primary blitz-btn--block" onClick={() => close(true)}>OK</button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </ModalContext.Provider>
  );
}

export const useModal = () => useContext(ModalContext);
