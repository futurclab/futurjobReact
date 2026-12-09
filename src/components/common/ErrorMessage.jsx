import { getErrorMessage } from "../../utils/getErrorMessage";

/**
 * @param {{error: unknown}} props
 * @returns {JSX.Element|null}
 */
function ErrorMessage({ error }) {
  if (!error) return null;
  const message = typeof error === "string" ? error : getErrorMessage(error);
  return (
    <p className="error-message" role="alert">
      {message}
    </p>
  );
}

export default ErrorMessage;