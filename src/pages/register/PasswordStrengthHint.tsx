import Meter from "../../components/Meter/Meter";
import type { MeterTone, MeterValue } from "../../components/Meter/Meter.types";
import Checklist from "../../components/Checklist/Checklist";
import type { ChecklistItem } from "../../components/Checklist/Checklist.types";
import Stack from "../../components/Stack/Stack";

function getRequirements(password: string): ChecklistItem[] {
  return [
    { label: "Mínimo 8 caracteres", met: password.length >= 8 },
    { label: "Al menos una mayúscula", met: /[A-Z]/.test(password) },
    { label: "Al menos un número", met: /\d/.test(password) },
    {
      label: "Al menos un símbolo (!@#$%^&*...)",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

interface Strength {
  value: MeterValue;
  tone: MeterTone;
  label?: string;
}

function getStrength(count: number): Strength {
  if (count === 0) return { value: 0, tone: "danger" };
  if (count === 1) return { value: 25, tone: "danger", label: "Débil" };
  if (count === 2) return { value: 50, tone: "warning", label: "Media" };
  if (count === 3) return { value: 75, tone: "info", label: "Fuerte" };
  return { value: 100, tone: "success", label: "Muy fuerte" };
}

interface Props {
  value: string;
}

function PasswordStrengthHint({ value }: Readonly<Props>) {
  const reqs = getRequirements(value);
  const metCount = reqs.filter((r) => r.met).length;
  const strength = getStrength(metCount);

  return (
    <Stack gap="xs">
      <Meter
        value={strength.value}
        tone={strength.tone}
        label={strength.label}
        ariaLabel="Seguridad de la contraseña"
      />
      <Checklist
        items={reqs}
        appearance="boxed"
        ariaLabel="Requisitos de la contraseña"
      />
    </Stack>
  );
}

export default PasswordStrengthHint;