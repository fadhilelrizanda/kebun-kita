"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createHarvest } from "@/lib/harvest";

export type FormState = {
  readonly ok: boolean;
  readonly message?: string;
  readonly errors?: Readonly<Record<string, string>>;
};

/**
 * Server Action behind the harvest form. Validation and the insert live in
 * `createHarvest`; this action only maps the result to form state and refreshes
 * every page that reads the harvest table.
 */
export async function recordHarvest(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  let result;
  try {
    result = createHarvest({
      plotId: formData.get("plotId"),
      cropId: formData.get("cropId"),
      kg: formData.get("kg"),
      harvestedAt: formData.get("harvestedAt"),
    });
  } catch {
    return { ok: false, message: "Gagal menyimpan, coba lagi" };
  }

  if (!result.ok) {
    return { ok: false, errors: result.errors };
  }

  revalidatePath("/");
  revalidatePath("/panen");
  revalidatePath("/musim");

  // Outside the try/catch: redirect signals by throwing, and catching it here
  // would turn a successful save into an error state.
  redirect("/panen?status=ok");
}
