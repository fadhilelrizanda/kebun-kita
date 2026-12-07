# Glossary

Domain language for Kebun Kita. UI copy is Indonesian; code identifiers use the English column names from the seed model (`plots`, `members`, `crops`, `plantings`, `harvests`, `rainfall`, `users`).

- **Petak (plot)** — one rentable 6×4 grid cell of the garden, identified by a code from `A1` to `F4`. A plot has one renter (`member`), a size in m², and a status.
- **Status petak** — `growing` (tumbuh: at least one active planting), `ready` (siap panen: at least one planting whose expected harvest date is within reach), `empty` (kosong: no active planting).
- **Anggota (member)** — a resident who rents one or more plots and pays a rent; not a login. Only the admin logs in.
- **Tanaman (crop)** — a species with a fixed color and `days_to_harvest`. Six exist: Kangkung 30, Bayam 35, Cabai rawit 90, Tomat 75, Terong 80, Serai 120.
- **Penanaman (planting)** — one crop planted in one plot from `planted_at` to `expected_harvest_at`. Active when `expected_harvest_at` is today or later.
- **Panen (harvest)** — a recorded weight in kg of one crop from one plot on one date. Harvests are the only source of the yield charts; a planting does not produce a harvest row by itself.
- **Curah hujan (rainfall)** — monthly millimetres for 12 months, shown as a line against harvest area/bar.
- **Musim (season)** — the seasonal view: harvest kg per crop per month, stacked, with rainfall on a second axis.
- **Kalender tanam (planting calendar)** — per-plot Gantt of active plantings from planted date to expected harvest.
- **KPI** — four numbers on Ringkasan: active plots, growing plants, this month's harvest kg, member count.
- **Admin** — the single demo login (`admin`), seeded with a bcrypt hash; gate for every dashboard page.
