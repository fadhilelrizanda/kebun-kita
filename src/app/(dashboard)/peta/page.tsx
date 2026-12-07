import { PlotDetailPanel } from "@/components/plotmap/PlotDetailPanel";
import { PlotMap } from "@/components/plotmap/PlotMap";
import { resolveSelectedCode } from "@/components/plotmap/selection";
import { Card, PageHeader } from "@/components/ui";
import { getCalendarRows, getPlotMap } from "@/lib/queries";

import styles from "./peta.module.css";

export const dynamic = "force-dynamic";

type PetaSearchParams = {
  plot?: string | string[];
};

export default async function PetaPage({
  searchParams,
}: {
  searchParams: Promise<PetaSearchParams>;
}) {
  const params = (await searchParams) ?? {};
  const requestedCode = resolveSelectedCode(params.plot);

  const plots = getPlotMap();
  const selectedPlot =
    (requestedCode
      ? plots.find((plot) => plot.code === requestedCode)
      : undefined) ?? null;
  const selectedRows = selectedPlot
    ? getCalendarRows().filter((row) => row.plotCode === selectedPlot.code)
    : [];

  return (
    <>
      <PageHeader
        title="Peta petak"
        description="Dua puluh empat petak kebun dalam satu peta yang bisa dibaca cepat. Pilih petak untuk melihat penyewa dan tanaman."
      />

      <div className={styles.layout}>
        <Card className={styles.mapCard}>
          <PlotMap plots={plots} selected={selectedPlot?.code ?? null} />
        </Card>
        <Card className={styles.panelCard}>
          <PlotDetailPanel plot={selectedPlot} rows={selectedRows} />
        </Card>
      </div>
    </>
  );
}
