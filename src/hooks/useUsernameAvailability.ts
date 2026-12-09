import { useEffect, useRef, useState } from "react";
import { usuarioService } from "../services/usuario.service";

export type UsernameAvailabilityStatus =
  | "idle"
  | "invalid"
  | "checking"
  | "available"
  | "taken"
  | "error";

interface UseUsernameAvailabilityReturn {
  status: UsernameAvailabilityStatus;
}

interface CheckResult {
  value: string;
  result: "available" | "taken" | "error";
}

export type UsernameChecker = (
  username: string,
) => Promise<{ disponible: boolean }>;

/** Formato de username del registro: 3-30 caracteres [A-Za-z0-9_]. */
export const USERNAME_REGEX = /^\w{3,30}$/;
const DEBOUNCE_MS = 400;

export function useUsernameAvailability(
  username: string,
  currentUsername: string,
  checker: UsernameChecker = usuarioService.checkUsernameDisponible,
): UseUsernameAvailabilityReturn {
  const [check, setCheck] = useState<CheckResult | null>(null);
  const debounceRef = useRef<number | undefined>(undefined);

  const trimmed = username.trim();
  const isUnchanged = !trimmed || trimmed === currentUsername;
  const isValidFormat = USERNAME_REGEX.test(trimmed);
  const shouldCheck = !isUnchanged && isValidFormat;

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!shouldCheck) return;

    let cancelled = false;
    debounceRef.current = window.setTimeout(() => {
      checker(trimmed)
        .then((res) => {
          if (cancelled) return;
          setCheck({
            value: trimmed,
            result: res.disponible ? "available" : "taken",
          });
        })
        .catch(() => {
          if (cancelled) return;
          setCheck({ value: trimmed, result: "error" });
        });
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [trimmed, shouldCheck, checker]);

  let status: UsernameAvailabilityStatus;
  if (isUnchanged) status = "idle";
  else if (!isValidFormat) status = "invalid";
  else if (check?.value === trimmed && check.result) status = check.result;
  else status = "checking";

  return { status };
}
