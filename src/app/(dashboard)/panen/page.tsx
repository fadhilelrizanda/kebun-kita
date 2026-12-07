import { HarvestForm } from "@/components/harvest/HarvestForm";
import { RecentHarvestTable } from "@/components/harvest/RecentHarvestTable";
import { Card, PageHeader } from "@/components/ui";
import { getPlotMap, getRecentHarvests, getSeasonData } from "@/lib/queries";
import { todayIso } from "@/lib/today";

import styles from "./panen.module.css";

export const dynamic = "force-dynamic";

export default async function PanenPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const { status } = await searchParams;
  const today = todayIso();
  const plots = getPlotMap().map((plot) => ({ id: plot.id, code: plot.code }));
  const crops = getSeasonData().crops.map((crop) => ({
    id: crop.id,
    name: crop.name,
  }));
  const recent = getRecentHarvests(15);

  return (
    <>
      <PageHeader
        title="Catat panen"
        description="Catat berat panen per tanaman dan petak. Ringkasan dan grafik ikut diperbarui."
      />

      <div className={styles.page}>
        <Card>
          <h3 className={styles.formTitle}>Panen baru</h3>
          <HarvestForm
            plots={plots}
            crops={crops}
            today={today}
            success={status === "ok"}
          />
        </Card>

        <Card>
          <RecentHarvestTable harvests={recent} />
        </Card>
      </div>
    </>
  );
}
