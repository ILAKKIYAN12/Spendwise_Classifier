import React from "react";

function ErrorHandler({ error }) {
  if (!error) {
    return null;
  }

  // Required by SRS: renders the error prop's text content so it is
  // discoverable in the DOM (e.g. "Failed to classify expense. Please try again.")
  return (
    <div
      className="error-handler"
      data-testid="global-error"
      style={{ color: "red" }}
    >
      {error}
    </div>
  );
}

export default ErrorHandler;