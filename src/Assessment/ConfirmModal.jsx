import React from "react";
import "./QuizEngineStyle.css";

// A centered, in-page confirm popup — not the browser's window.confirm
function ConfirmModal({ message, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  return (
    <div className="confirm-overlay" role="dialog" aria-modal="true">
      <div className="confirm-box">
        <p className="confirm-message">{message}</p>
        <div className="confirm-buttons">
          <button className="confirm-cancel" onClick={onCancel}>
            {cancelLabel || "Stay"}
          </button>
          <button className="confirm-leave" onClick={onConfirm}>
            {confirmLabel || "Leave"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
