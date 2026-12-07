"use client";

import { useActionState, type ReactNode } from "react";

import { recordHarvest, type FormState } from "@/app/(dashboard)/panen/actions";

import styles from "./harvest.module.css";

const initialState: FormState = { ok: false };

export type HarvestPlotOption = {
  readonly id: number;
  readonly code: string;
};

export type HarvestCropOption = {
  readonly id: number;
  readonly name: string;
};

function fieldAria(id: string, error: string | undefined) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className={styles.error} id={`${id}-error`} role="alert">
          <svg
            className={styles.errorIcon}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="8" cy="8" r="6.4" />
            <path d="M8 4.8v3.8" />
            <path d="M8 11.2h.01" />
          </svg>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Client form for one harvest. The date stays pinned to today; every other
 * field resets because a successful submit redirects back to `/panen`.
 */
export function HarvestForm({
  plots,
  crops,
  today,
  success = false,
}: {
  plots: readonly HarvestPlotOption[];
  crops: readonly HarvestCropOption[];
  today: string;
  success?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    recordHarvest,
    initialState,
  );
  const errors = state.errors ?? {};

  return (
    <form className={styles.form} action={formAction} noValidate>
      {success ? (
        <p className={styles.success} role="status">
          <svg
            className={styles.successIcon}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="m3.4 8.4 3 3 6.2-6.8" />
          </svg>
          Panen tercatat
        </p>
      ) : null}

      {state.message && !state.ok ? (
        <p className={styles.formError} role="alert">
          {state.message}
        </p>
      ) : null}

      <div className={styles.fields}>
        <Field id="harvest-plotId" label="Petak" error={errors.plotId}>
          <select
            className={styles.control}
            id="harvest-plotId"
            name="plotId"
            defaultValue=""
            {...fieldAria("harvest-plotId", errors.plotId)}
          >
            <option value="">Pilih petak</option>
            {plots.map((plot) => (
              <option key={plot.id} value={plot.id}>
                {plot.code}
              </option>
            ))}
          </select>
        </Field>

        <Field id="harvest-cropId" label="Tanaman" error={errors.cropId}>
          <select
            className={styles.control}
            id="harvest-cropId"
            name="cropId"
            defaultValue=""
            {...fieldAria("harvest-cropId", errors.cropId)}
          >
            <option value="">Pilih tanaman</option>
            {crops.map((crop) => (
              <option key={crop.id} value={crop.id}>
                {crop.name}
              </option>
            ))}
          </select>
        </Field>

        <Field id="harvest-kg" label="Berat (kg)" error={errors.kg}>
          <input
            className={styles.control}
            id="harvest-kg"
            name="kg"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="mis. 2.5"
            {...fieldAria("harvest-kg", errors.kg)}
          />
        </Field>

        <Field id="harvest-harvestedAt" label="Tanggal panen" error={errors.harvestedAt}>
          <input
            className={styles.control}
            id="harvest-harvestedAt"
            name="harvestedAt"
            type="date"
            max={today}
            defaultValue={today}
            {...fieldAria("harvest-harvestedAt", errors.harvestedAt)}
          />
        </Field>
      </div>

      <button className={styles.submit} type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan panen"}
      </button>
    </form>
  );
}
