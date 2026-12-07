import { SeasonChart } from "@/components/charts/SeasonChart";
import { SeasonSummary } from "@/components/charts/SeasonSummary";
import { SeasonTable } from "@/components/charts/SeasonTable";
import { Card, PageHeader } from "@/components/ui";
import { getSeasonData } from "@/lib/queries";

import styles from "./musim.module.css";

export const dynamic = "force-dynamic";

export default function MusimPage() {
  const data = getSeasonData();

  return (
    <>
      <PageHeader
        title="Musim"
        description="Panen per tanaman dan curah hujan sepanjang tahun."
      />
      <div className={styles.page}>
        <SeasonSummary data={data} />
        <Card className={styles.card}>
          <SeasonChart data={data} />
        </Card>
        <Card className={styles.card}>
          <SeasonTable data={data} />
        </Card>
      </div>
    </>
  );
}
