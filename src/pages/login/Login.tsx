import { useLogin } from "./useLogin";
import Form from "../../components/Form/Form";
import FormField from "../../components/Form/FormField";
import Button from "../../components/Button/Button";
import BrandPanel from "../../components/BrandPanel/BrandPanel";
import SplitPanelLayout from "../../components/SplitPanelLayout/SplitPanelLayout";
import { Link } from "react-router-dom";
import type { FormFieldType, SelectOption } from "../../types";

interface FieldDefinition {
  name: "email" | "password";
  label: string;
  type: FormFieldType;
  placeholder: string;
  toggleable?: boolean;
  options?: SelectOption[];
}

const FIELDS: FieldDefinition[] = [
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "tucorreo@ejemplo.com",
  },
  {
    name: "password",
    label: "Contraseña",
    type: "password",
    placeholder: "••••••••",
    toggleable: true,
  },
];

function Login() {
  const { formData, loading, error, handleChange, handleSubmit } = useLogin();

  return (
    <SplitPanelLayout
      aside={<BrandPanel />}
      logo="MEC3D"
      subtitle="Marketplace de piezas mecánicas"
      title="Iniciá sesión"
      error={error}
      footer={
        <>
          ¿No tenés cuenta? <Link to="/register">Registrate gratis</Link>
        </>
      }
    >
      <Form onSubmit={handleSubmit} columns={1}>
        {FIELDS.map((field) => (
          <FormField
            key={field.name}
            label={field.label}
            name={field.name}
            type={field.type}
            placeholder={field.placeholder}
            toggleable={field.toggleable}
            value={formData[field.name]}
            onChange={handleChange(field.name)}
            required
          />
        ))}

        <Button
          title={loading ? "Ingresando..." : "Ingresar"}
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
        />
      </Form>
    </SplitPanelLayout>
  );
}

export default Login;
