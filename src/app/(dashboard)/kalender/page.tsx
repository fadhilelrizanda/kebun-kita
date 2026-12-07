import { EmptyState, PageHeader } from "@/components/ui";

export default function KalenderPage() {
  return (
    <>
      <PageHeader
        title="Kalender tanam"
        description="Jadwal tanam dan perkiraan panen tiap petak."
      />
      <EmptyState
        title="Segera hadir"
        description="Kalender tanam per petak akan tampil di sini."
      />
    </>
  );
}
