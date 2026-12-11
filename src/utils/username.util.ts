import type { StatusIndicatorProps } from "../components/StatusIndicator/StatusIndicator.types";
import type { UsernameAvailabilityStatus } from "../hooks/useUsernameAvailability";

/**
 * Traduce la disponibilidad de un username al indicador genérico de estado
 * (spinner / tilde / cruz) que se muestra a la derecha del campo.
 */
export function usernameStatusIndicator(
  status: UsernameAvailabilityStatus,
): Pick<StatusIndicatorProps, "status" | "label"> {
  switch (status) {
    case "checking":
      return { status: "loading", label: "Comprobando disponibilidad" };
    case "available":
      return { status: "success" };
    case "taken":
    case "invalid":
      return { status: "error" };
    default:
      return { status: "idle" };
  }
}
