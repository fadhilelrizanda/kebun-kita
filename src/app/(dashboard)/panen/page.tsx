import { EmptyState, PageHeader } from "@/components/ui";

export default function PanenPage() {
  return (
    <>
      <PageHeader
        title="Catat panen"
        description="Catat berat panen per tanaman dan petak."
      />
      <EmptyState
        title="Segera hadir"
        description="Form catat panen dan riwayat panen terakhir akan tampil di sini."
      />
    </>
  );
}
