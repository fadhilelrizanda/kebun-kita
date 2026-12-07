import { EmptyState, PageHeader } from "@/components/ui";

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Ringkasan"
        description="Keadaan kebun hari ini dalam satu pandangan."
      />
      <EmptyState
        title="Segera hadir"
        description="KPI petak aktif, tanaman tumbuh, panen bulan ini, dan jumlah anggota akan tampil di sini."
      />
    </>
  );
}
