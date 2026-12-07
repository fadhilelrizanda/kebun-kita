import { EmptyState, PageHeader } from "@/components/ui";

export default function MusimPage() {
  return (
    <>
      <PageHeader
        title="Musim"
        description="Panen per tanaman dan curah hujan sepanjang tahun."
      />
      <EmptyState
        title="Segera hadir"
        description="Grafik panen musiman dan curah hujan akan tampil di sini."
      />
    </>
  );
}
