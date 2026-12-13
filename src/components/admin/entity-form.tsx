'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save } from 'lucide-react';
import { useForm, type FieldValues, type Resolver } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import type { ActionResult } from '@/lib/utils/action-result';
import { FormFields, type FieldDef } from './form-fields';
import { toast } from './toast';

/**
 * Generic admin form: React Hook Form + the module's own Zod schema (same schema the server enforces).
 * Server-side field errors are mapped back onto the matching inputs.
 */
export function EntityForm<S extends z.ZodType>({
  schema,
  fields,
  defaultValues,
  onSave,
  onSaved,
  submitLabel = 'Save',
  extraActions,
}: {
  schema: S;
  fields: FieldDef[];
  defaultValues: Record<string, unknown>;
  onSave: (values: z.output<S>) => Promise<ActionResult<unknown>>;
  onSaved?: () => void;
  submitLabel?: string;
  extraActions?: React.ReactNode;
}) {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FieldValues>({
    resolver: zodResolver(schema as never) as unknown as Resolver<FieldValues>,
    defaultValues,
    mode: 'onTouched',
  });

  const submit = handleSubmit(
    async (values) => {
      const res = await onSave(values as z.output<S>);
      if (res.ok) {
        toast('success', res.message ?? 'Saved');
        onSaved?.();
      } else {
        toast('error', res.error);
        for (const [path, message] of Object.entries(res.fieldErrors ?? {})) setError(path, { message });
      }
    },
    () => toast('error', 'Please fix the highlighted fields.'),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <FormFields fields={fields} control={control} errors={errors} />
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
        {isDirty && <span className="mr-auto text-xs text-warning">Unsaved changes</span>}
        {extraActions}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
