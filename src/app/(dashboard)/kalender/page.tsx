import { CalendarLegend } from "@/components/calendar/CalendarLegend";
import { CalendarSummary } from "@/components/calendar/CalendarSummary";
import { PlantingCalendar } from "@/components/calendar/PlantingCalendar";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { getCalendarRows, getSeasonData } from "@/lib/queries";
import { todayIso } from "@/lib/today";

import styles from "./kalender.module.css";

export const dynamic = "force-dynamic";

export default function KalenderPage() {
  const rows = getCalendarRows();
  const today = todayIso();

  return (
    <>
      <PageHeader
        title="Kalender tanam"
        description="Gantt dua belas minggu per petak, dari tanggal tanam sampai perkiraan panen."
      />

      {rows.length === 0 ? (
        <EmptyState
          title="Belum ada penanaman aktif"
          description="Jadwal tanam dan panen akan tampil setelah ada penanaman yang masih berjalan."
        />
      ) : (
        <div className={styles.page}>
          <CalendarSummary rows={rows} today={today} />
          <Card className={styles.card}>
            <PlantingCalendar rows={rows} today={today} />
            <CalendarLegend crops={getSeasonData().crops} rows={rows} />
          </Card>
        </div>
      )}
    </>
  );
}
