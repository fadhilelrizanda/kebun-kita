import { HarvestChart } from "@/components/charts/HarvestChart";
import { MiniPlotMap } from "@/components/MiniPlotMap";
import { NextHarvestList } from "@/components/NextHarvestList";
import { Card, PageHeader, StatTile } from "@/components/ui";
import { formatKg } from "@/lib/format";
import {
  getKpi,
  getMonthlyHarvests,
  getNextHarvests,
  getPlotMap,
  getSeasonData,
} from "@/lib/queries";

import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const kpi = getKpi();
  const harvests = getMonthlyHarvests();
  const rainfall = getSeasonData().rainfall;
  const plots = getPlotMap();
  const nextHarvests = getNextHarvests(5);

  return (
    <>
      <PageHeader
        title="Ringkasan"
        description="Keadaan kebun hari ini dalam satu pandangan."
      />

      <div className={styles.kpiGrid}>
        <StatTile label="Petak aktif" value={kpi.activePlots} />
        <StatTile label="Tanaman tumbuh" value={kpi.growingCrops} />
        <StatTile label="Panen bulan ini" value={formatKg(kpi.monthKg)} />
        <StatTile label="Anggota" value={kpi.members} />
      </div>

      <div className={styles.mainGrid}>
        <Card className={styles.chartCard}>
          <HarvestChart data={harvests} rainfall={rainfall} />
        </Card>
        <Card className={styles.mapCard}>
          <MiniPlotMap plots={plots} />
        </Card>
      </div>

      <Card className={styles.nextCard}>
        <NextHarvestList harvests={nextHarvests} />
      </Card>
    </>
  );
}
