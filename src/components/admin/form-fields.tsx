'use client';

import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Controller, get, useFieldArray, type Control, type FieldErrors, type FieldValues } from 'react-hook-form';
import { inputClass } from '@/components/forms/field';
import { ImageInput, ImagesInput } from './image-input';
import { cn } from '@/lib/utils';

export type FieldDef =
  | {
      name: string;
      label: string;
      type: 'text' | 'textarea' | 'url' | 'email' | 'month' | 'number' | 'color';
      hint?: string;
      placeholder?: string;
      required?: boolean;
      wide?: boolean;
      rows?: number;
    }
  | { name: string; label: string; type: 'select'; options: ReadonlyArray<{ value: string; label: string }>; hint?: string; required?: boolean; wide?: boolean }
  | { name: string; label: string; type: 'switch'; hint?: string; wide?: boolean }
  | { name: string; label: string; type: 'list'; hint?: string; wide?: boolean; rows?: number }
  | { name: string; label: string; type: 'image' | 'images'; hint?: string; wide?: boolean }
  | {
      name: string;
      label: string;
      type: 'group';
      fields: FieldDef[];
      itemLabel: (item: Record<string, unknown>, index: number) => string;
      newItem: Record<string, unknown>;
      hint?: string;
      wide?: boolean;
    };

function Label({ htmlFor, children, required }: { htmlFor?: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="text-xs font-medium text-fg/85">
      {children}
      {required && <span className="ml-0.5 text-danger">*</span>}
    </label>
  );
}

function Message({ error, hint }: { error?: string; hint?: string }) {
  if (error)
    return (
      <p role="alert" className="text-xs text-danger">
        {error}
      </p>
    );
  return hint ? <p className="text-xs text-subtle">{hint}</p> : null;
}

/** string[] edited as one item per line. */
function ListInput({ id, value, onChange, rows = 4, invalid }: { id: string; value: string[] | undefined; onChange: (v: string[]) => void; rows?: number; invalid?: boolean }) {
  const [text, setText] = useState(() => (value ?? []).join('\n'));
  return (
    <textarea
      id={id}
      rows={rows}
      value={text}
      aria-invalid={invalid}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean));
      }}
      className={cn(inputClass, 'font-mono text-xs leading-relaxed')}
      placeholder="One item per line"
    />
  );
}

function GroupField<T extends FieldValues>({
  def,
  control,
  errors,
  path,
}: {
  def: Extract<FieldDef, { type: 'group' }>;
  control: Control<T>;
  errors: FieldErrors<T>;
  path: string;
}) {
  const { fields, append, remove, move } = useFieldArray({ control, name: path as never });
  const [open, setOpen] = useState<number | null>(fields.length ? 0 : null);
  const groupError = (get(errors, path) as { message?: string } | undefined)?.message;

  return (
    <div className="space-y-3">
      {fields.map((f, i) => {
        const isOpen = open === i;
        const itemError = get(errors, `${path}.${i}`);
        return (
          <div key={f.id} className={cn('rounded-xl border bg-bg/30', itemError ? 'border-danger/50' : 'border-line')}>
            <div className="flex items-center gap-2 p-3">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex-1 truncate text-left text-sm font-medium" aria-expanded={isOpen}>
                {def.itemLabel(f as unknown as Record<string, unknown>, i)}
              </button>
              <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} className="rounded p-1 text-muted hover:text-fg disabled:opacity-30" aria-label="Move up">
                <ChevronUp size={16} />
              </button>
              <button type="button" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} className="rounded p-1 text-muted hover:text-fg disabled:opacity-30" aria-label="Move down">
                <ChevronDown size={16} />
              </button>
              <button type="button" onClick={() => remove(i)} className="rounded p-1 text-danger hover:bg-danger/10" aria-label="Remove item">
                <Trash2 size={15} />
              </button>
            </div>
            {isOpen && (
              <div className="border-t border-line p-4">
                <FormFields fields={def.fields} control={control} errors={errors} prefix={`${path}.${i}.`} />
              </div>
            )}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => {
          append(structuredClone(def.newItem) as never);
          setOpen(fields.length);
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-line-strong px-3 py-2 text-xs text-muted hover:border-accent hover:text-fg"
      >
        <Plus size={14} /> Add {def.label.toLowerCase().replace(/s$/, '')}
      </button>
      {groupError && <p className="text-xs text-danger">{groupError}</p>}
    </div>
  );
}

/** Renders a list of field definitions bound to a React Hook Form instance. */
export function FormFields<T extends FieldValues>({
  fields,
  control,
  errors,
  prefix = '',
}: {
  fields: FieldDef[];
  control: Control<T>;
  errors: FieldErrors<T>;
  prefix?: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((def) => {
        const path = `${prefix}${def.name}`;
        const id = `f-${path.replace(/\./g, '-')}`;
        const error = (get(errors, path) as { message?: string } | undefined)?.message;
        const wide = def.wide || ['textarea', 'list', 'images', 'group', 'image'].includes(def.type);

        if (def.type === 'group') {
          return (
            <fieldset key={path} className="grid gap-2 sm:col-span-2">
              <legend className="mb-2 text-xs font-medium text-fg/85">{def.label}</legend>
              <GroupField def={def} control={control} errors={errors} path={path} />
              <Message hint={def.hint} />
            </fieldset>
          );
        }

        return (
          <div key={path} className={cn('grid content-start gap-1.5', wide && 'sm:col-span-2')}>
            {def.type !== 'switch' && (
              <Label htmlFor={id} required={'required' in def ? def.required : false}>
                {def.label}
              </Label>
            )}
            <Controller
              control={control}
              name={path as never}
              render={({ field }) => {
                const v = field.value as unknown;
                switch (def.type) {
                  case 'textarea':
                    return <textarea id={id} rows={def.rows ?? 4} {...field} value={(v as string) ?? ''} aria-invalid={Boolean(error)} placeholder={def.placeholder} className={inputClass} />;
                  case 'select':
                    return (
                      <select id={id} {...field} value={(v as string) ?? ''} aria-invalid={Boolean(error)} className={inputClass}>
                        {def.options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    );
                  case 'switch':
                    return (
                      <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-bg/30 px-4 py-3">
                        <span className="text-sm">{def.label}</span>
                        <input id={id} type="checkbox" checked={Boolean(v)} onChange={(e) => field.onChange(e.target.checked)} className="peer sr-only" />
                        <span aria-hidden className="relative h-6 w-11 rounded-full bg-line-strong transition peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-cyan after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
                      </label>
                    );
                  case 'list':
                    return <ListInput id={id} value={v as string[]} onChange={field.onChange} rows={def.rows} invalid={Boolean(error)} />;
                  case 'image':
                    return <ImageInput value={v as never} onChange={field.onChange} label={def.label} invalid={Boolean(error)} />;
                  case 'images':
                    return <ImagesInput value={(v as never[]) ?? []} onChange={field.onChange} label={def.label} />;
                  case 'number':
                    return <input id={id} type="number" {...field} value={(v as number) ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} aria-invalid={Boolean(error)} className={inputClass} />;
                  case 'color':
                    return (
                      <div className="flex items-center gap-3">
                        <input type="color" value={(v as string) || '#3b82f6'} onChange={(e) => field.onChange(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-line-strong bg-transparent" aria-label={def.label} />
                        <input id={id} {...field} value={(v as string) ?? ''} className={cn(inputClass, 'font-mono')} aria-invalid={Boolean(error)} />
                      </div>
                    );
                  default:
                    return (
                      <input
                        id={id}
                        type={def.type === 'month' ? 'month' : def.type === 'url' ? 'url' : def.type === 'email' ? 'email' : 'text'}
                        {...field}
                        value={(v as string) ?? ''}
                        aria-invalid={Boolean(error)}
                        placeholder={def.placeholder}
                        className={inputClass}
                      />
                    );
                }
              }}
            />
            <Message error={error} hint={def.hint} />
          </div>
        );
      })}
    </div>
  );
}
