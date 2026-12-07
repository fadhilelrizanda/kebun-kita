import { EmptyState, PageHeader } from "@/components/ui";

export default function PetaPage() {
  return (
    <>
      <PageHeader
        title="Peta petak"
        description="Dua puluh empat petak kebun dalam satu peta yang bisa dibaca cepat."
      />
      <EmptyState
        title="Segera hadir"
        description="Peta petak dengan status tumbuh, siap panen, dan kosong akan tampil di sini."
      />
    </>
  );
}
