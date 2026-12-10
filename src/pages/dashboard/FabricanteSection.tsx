import type { ReactNode } from "react";
import { Hammer, Plus } from "lucide-react";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import EmptyState from "../../components/EmptyState/EmptyState";
import Form from "../../components/Form/Form";
import FormField from "../../components/Form/FormField";
import Stack from "../../components/Stack/Stack";
import TagList from "../../components/Tag/TagList";
import {
  useFabricanteCapacidades,
  type CapacidadEditable,
} from "../../hooks/useFabricanteCapacidades";
import type { PerfilCompleto, RolUsuario } from "../../interfaces";
import type { AddToast } from "../../types";

interface FabricanteSectionProps {
  readonly profile: PerfilCompleto;
  readonly onRolChange: (newRol: RolUsuario) => void;
  readonly addToast: AddToast;
}

interface CapacidadCardCopy {
  title: string;
  icon?: ReactNode;
  empty: string;
  fieldLabel: string;
  fieldName: string;
  placeholder: string;
  addLabel: string;
}

/** Card de una capacidad editable: etiquetas removibles + select y botón "Agregar". */
function CapacidadCard({
  capacidad,
  copy,
}: Readonly<{ capacidad: CapacidadEditable; copy: CapacidadCardCopy }>) {
  return (
    <Card disableHover title={copy.title} icon={copy.icon}>
      <Stack gap="md">
        {capacidad.items.length > 0 ? (
          <TagList
            ariaLabel={copy.title}
            shape="pill"
            disabled={capacidad.saving}
            getRemoveLabel={(label) => `Eliminar ${label}`}
            items={capacidad.items.map((nombre) => ({
              label: nombre,
              onRemove: () => capacidad.remove(nombre),
            }))}
          />
        ) : (
          <EmptyState size="sm" title={copy.empty} />
        )}
        <Form layout="inline">
          <FormField
            label={copy.fieldLabel}
            name={copy.fieldName}
            type="select"
            value={capacidad.selected}
            onChange={(e) => capacidad.setSelected(e.target.value)}
            options={capacidad.options}
            placeholder={copy.placeholder}
            disabled={capacidad.saving || capacidad.options.length === 0}
          />
          <Button
            title={copy.addLabel}
            variant="primary"
            size="md"
            icon={<Plus size={14} strokeWidth={2} />}
            loading={capacidad.saving}
            disabled={!capacidad.selected}
            onClick={capacidad.add}
          />
        </Form>
      </Stack>
    </Card>
  );
}

/** Sección "Fabricante" del dashboard: alta como fabricante o edición de capacidades. */
function FabricanteSection({
  profile,
  onRolChange,
  addToast,
}: FabricanteSectionProps) {
  const fabricante = useFabricanteCapacidades(profile, onRolChange, addToast);

  if (!fabricante.isFabricante) {
    return (
      <>
        <Card disableHover>
          <EmptyState
            size="lg"
            icon={<Hammer size={36} strokeWidth={1.5} />}
            title="Registrate como fabricante para ofrecer tus servicios de producción"
            actions={
              <Button
                title="+ Soy fabricante"
                variant="primary"
                size="md"
                onClick={fabricante.openConfirm}
              />
            }
          />
        </Card>
        <ConfirmDialog
          open={fabricante.confirmOpen}
          title="Registrarse como fabricante"
          message="¿Querés registrarte como fabricante? Podrás configurar tus materiales y tecnologías para ofrecer servicios de producción."
          confirmLabel="Sí, soy fabricante"
          variant="info"
          loading={fabricante.becoming}
          onConfirm={fabricante.becomeFabricante}
          onCancel={fabricante.closeConfirm}
        />
      </>
    );
  }

  return (
    <>
      <CapacidadCard
        capacidad={fabricante.tecnologias}
        copy={{
          title: "Tecnologías",
          icon: <Hammer size={18} strokeWidth={1.5} />,
          empty: "Sin tecnologías agregadas",
          fieldLabel: "Agregar tecnología",
          fieldName: "tecnologia",
          placeholder: "Seleccioná una tecnología",
          addLabel: "Agregar tecnología",
        }}
      />
      <CapacidadCard
        capacidad={fabricante.materiales}
        copy={{
          title: "Materiales",
          empty: "Sin materiales agregados",
          fieldLabel: "Agregar material",
          fieldName: "material",
          placeholder: "Seleccioná un material",
          addLabel: "Agregar material",
        }}
      />
    </>
  );
}

export default FabricanteSection;
