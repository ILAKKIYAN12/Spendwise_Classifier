import React, { useEffect, useRef } from "react";

function BudgetAlertModal({ isOpen, alertMessage }) {
  const modalRef = useRef(null);

  // Required by SRS: on open, scrollIntoView() is called on the root element
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.scrollIntoView();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="budget-alert-modal" ref={modalRef} role="dialog">
      <p>{alertMessage}</p>
    </div>
  );
}

export default BudgetAlertModal;