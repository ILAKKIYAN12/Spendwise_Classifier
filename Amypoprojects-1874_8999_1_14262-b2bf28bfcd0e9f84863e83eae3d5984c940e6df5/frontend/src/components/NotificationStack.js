import React, { useState, useEffect } from "react";

function NotificationStack({ alerts }) {
  const [visibleAlerts, setVisibleAlerts] = useState(alerts || []);

  useEffect(() => {
    setVisibleAlerts(alerts || []);
  }, [alerts]);

  // Required by SRS: dismissing removes only that alert; others remain
  const handleDismiss = (id) => {
    setVisibleAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="notification-stack">
      {visibleAlerts.map((alert) => (
        <div
          key={alert.id}
          data-testid={`alert-${alert.id}`}
          className={`notification notification-${alert.type}`}
        >
          <span>{alert.message}</span>
          <button
            data-testid={`dismiss-${alert.id}`}
            onClick={() => handleDismiss(alert.id)}
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}

export default NotificationStack;