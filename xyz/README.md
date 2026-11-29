# DOBLAR.IO // HARDWARE ARCHIVE & ASSEMBLY MANUAL (v4 — 5-Rig Queue + Live Sync)

A multi-page static website for GitHub Pages (`doblar.io/PC/`) covering all 5 active builds, backed by your **PC Builds & Hardware Allocation** Google Sheet.

## What's Included (5 Active Rigs + Spares)
- `index.html` — Master overview, live KPI counters (`05` active rigs, `47` line items, `60` units, `$330` spend), clickable rig cards (`01–05`), filterable master parts ledger, and live Google Sheet sync controls.
- `mias-pc.html` — **Rig 01:** Mia's PC (Gaming) — Core i7-6800K, ASUS X99-A II, GTX 1080 8GB.
- `reynas-pc.html` — **Rig 02:** Reyna's PC (HeavyM) — Dell OptiPlex 7010 in NZXT H5, Xeon E3-1230 v2, GTX 1060 6GB.
- `basement-server.html` — **Rig 03:** Basement Server — Open-air wall board, Xeon E5-2690 v3, Machinist X99, 2x 8TB HDDs, 550W Dell PSU.
- `my-pc.html` — **Rig 04:** My PC (HeavyM) — White DeepCool case, Gigabyte B550M, harvested Ryzen 5 5500 + RX 6600, 64GB Crucial DDR4, 2TB Samsung 990 NVMe, 2x Epson PowerLite 430.
- `teos-pc.html` — **Rig 05:** Teo's Gaming PC — Ryzen 7 5800XT ($200 Newegg), ROG Strix B550-F Gaming WiFi II, 64GB Crucial Pro DDR4-3200, 1TB Samsung 990 NVMe, 1TB HDD, MSI RTX 5060, plus teardown/cleaning steps for harvesting the 5500 & RX 6600.

## Upgrading Your Apps Script (`apps-script/Code.gs`)
If you already deployed `v3` in Google Sheets, update `Code.gs` in **Extensions -> Apps Script** with the new `apps-script/Code.gs` (which sets `HEADER_ROW_INDEX = 3` to match the cleaned Master Parts List and maps `"Teo's Gaming PC"` to its tab), click **Save**, and click **Deploy -> Manage deployments -> Edit (pencil icon) -> New version -> Deploy** (this keeps your exact same Web App URL!).
