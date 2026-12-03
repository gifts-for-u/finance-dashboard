# Finance Dashboard Mobile — Implementation Plan & Handoff Guide

> **Status:** Planning / Ready for Phase 1 Scaffold  
> **Branch:** `feat/mobile-kmp-app`  
> **Target v1:** Android (struktural siap lanjut ke iOS tanpa rewrite)  
> **Mode Data:** 100% Local-Only (tanpa login, tanpa Firebase), Sync-Ready

---

## 1. Ringkasan Keputusan Arsitektur

| Aspek | Keputusan |
|---|---|
| **Stack & Platform** | **Kotlin Multiplatform (KMP) + Compose Multiplatform** (`composeApp/commonMain`, `androidMain`, `iosMain`) |
| **Lokasi Repo** | Monorepo di folder `mobile/` bersama web app `remaster/` |
| **Auth & Cloud** | **Tanpa login & tanpa Firebase** di v1 — langsung masuk Dashboard |
| **Database Lokal** | **Room KMP** (`androidx.room` + `BundledSQLiteDriver`), 4 tabel relasional |
| **Potensi Sync Masa Depan** | Non-Firestore: Google Drive/iCloud file backup, **Supabase (`supabase-kt`)**, atau **Turso (libSQL)**. Semua entity menyiapkan `UUID` + `updatedAtEpochMs` + `isDeleted` |
| **Cakupan Fitur v1** | Parity penuh dengan web `remaster/`: Dashboard, Income, Expense, Budget, Reports, Custom Categories, navigasi bulan |
| **Backup & Restore** | **Export & Import JSON manual** di v1 (via Android SAF) |
| **Keamanan Lokal (App Lock)** | Tanpa PIN/Biometrik di v1 (fokus kecepatan catat transaksi harian) |
| **Desain & Tema** | **Material 3** dengan **pilihan preset warna tema (accent color picker)** + Light/Dark/System (bukan mengikuti wallpaper Android). Token UI terpusat di `ui/theme/` |

---

## 2. 🚧 CHECKPOINT WAJIB SEBELUM IMPLEMENTASI UI (Fase 2 & 3)

> **PENTING UNTUK AGENT / KONTRIBUTOR SAAT LANJUT DI RUMAH:**  
> Jangan langsung menulis layar UI final sebelum checkpoint berikut selesai dikonfirmasi bersama pemilik repo:

1. **Uizze (`https://uizze.com`)**
   - Pasang skill UI/UX dari Uizze (`uizze-ui` / `ui-design` + anti-slop gate).
   - Opsional: hubungkan **Uizze MCP (`uizze.com/mcp`)** jika dibutuhkan untuk menarik referensi layar/flow aplikasi mobile produksi.
2. **Hallmark (`https://github.com/Nutlope/hallmark`)**
   - Pasang skill: `npx skills add nutlope/hallmark -g`
   - Adaptasi prinsip anti-AI-slop (hierarki tipografi, surface contrast, spacing, job-driven layout) ke komponen & token **Compose Multiplatform**.
3. **Figcraft & `mobile/DESIGN.md`**
   - Baca [`mobile/DESIGN.md`](./DESIGN.md) (mengikuti spesifikasi `google-labs-code/design.md`) sebagai *single source of truth* token warna, tipografi, layout, dan komponen.
   - Hubungkan workflow **Figcraft** agar pemilik repo bisa review & tweak visual UI secara langsung.
   - Pastikan seluruh token desain (`Color`, `Typography`, `Shapes`, `Spacing`) terisolasi di `ui/theme/` dan komponen UI murni stateless agar tweak desain tidak menyentuh logic Room/Repository.

---

## 3. Prasyarat Environment Lokal (Setup di Rumah)

Sebelum menjalankan build Gradle di perangkat rumah, pastikan tersedia:
- **Android Studio** (terbaru — sudah termasuk JetBrains Runtime JDK 17/21, Android SDK, dan Emulator), **atau** JDK 17/21 + Android SDK Command-Line Tools dengan `ANDROID_HOME` terset.
- **Git**: tarik branch ini:
  ```bash
  git fetch origin
  git checkout feat/mobile-kmp-app
  ```
- Verifikasi cepat:
  ```bash
  java -version
  ```

---

## 4. Struktur Modul KMP (`mobile/`)

```text
mobile/
├── PLAN.md                          # Dokumen ini
├── gradle/libs.versions.toml        # Version catalog terpusat
├── settings.gradle.kts
├── build.gradle.kts
└── composeApp/
    ├── build.gradle.kts             # Targets: androidTarget(), iosArm64(), iosSimulatorArm64()
    └── src/
        ├── commonMain/kotlin/com/financedashboard/mobile/
        │   ├── data/
        │   │   ├── local/           # Room KMP Database, Entities, DAOs, DefaultCategorySeeder
        │   │   ├── backup/          # JsonBackupManager (kotlinx.serialization)
        │   │   ├── prefs/           # ThemeMode & AccentColorPreset storage
        │   │   └── repository/      # FinanceRepository (abstraksi sync-ready)
        │   ├── domain/
        │   │   ├── model/           # Domain models (Income, Expense, Budget, Category, MonthlyReport)
        │   │   └── util/            # Validators, RupiahFormatter, DateUtils
        │   ├── ui/
        │   │   ├── theme/           # M3 Theme, AccentColorPreset, Tokens (Figcraft-ready)
        │   │   ├── components/      # StatCard, PieChart, BarChart, MonthSelector, BottomSheet
        │   │   ├── navigation/      # Bottom Navigation (5 tab) + FAB Quick Add
        │   │   └── screens/         # Dashboard, Income, Expense, Budget, Reports, Settings
        │   └── App.kt               # Root Composable + Koin DI
        ├── androidMain/             # MainActivity, Room Android builder, SAF JSON Export/Import
        ├── iosMain/                 # Room iOS builder, Document picker (siap fase iOS)
        └── commonTest/              # Unit test validators, formatter, date utils, JSON backup
```

---

## 5. Skema Database Lokal (Room KMP) & Parity Rules

Parity penuh dengan `PRD.md` Section 7 dan `remaster/src/context/FinanceContext.jsx`:

### 5.1 Tabel SQLite (4 Tabel)

1. **`categories`**
   - `id: String` (PK, slug atau UUID)
   - `name: String` (max 50 karakter, wajib)
   - `colorHex: String` (contoh `#FF647C`, default `#94A3B8`)
   - `iconName: String` (mapping 29 icon parity `remaster/src/lib/iconMap.js`)
   - `isDefault: Boolean` (`true` tidak boleh dihapus)
   - `updatedAtEpochMs: Long`
   - `isDeleted: Boolean` (default `false`)

   **Default Categories (Pre-Seed saat DB pertama kali dibuat):**
   - `kebutuhan-dapur` — `Kebutuhan Dapur` (`#FF647C`, `ShoppingBag`, `isDefault = true`)
   - `kebutuhan-rumah` — `Kebutuhan Rumah` (`#4BC0C0`, `Home`, `isDefault = true`)
   - `transportasi` — `Transportasi` (`#94A3B8`, `Car`, `isDefault = true`)
   - `lainnya` — `Lainnya` (`#94A3B8`, `Coffee`, `isDefault = true`)

2. **`incomes`**
   - `id: String` (PK, UUID)
   - `source: String` (max 100 karakter)
   - `description: String` (max 255 karakter)
   - `amount: Long` (`> 0` dan `<= 1_000_000_000_000L`)
   - `dateEpochMs: Long`
   - `monthKey: String` (`YYYY-MM`, indexed)
   - `updatedAtEpochMs: Long`
   - `isDeleted: Boolean`

3. **`expenses`**
   - `id: String` (PK, UUID)
   - `categoryId: String` (FK → `categories.id`)
   - `description: String` (max 255 karakter)
   - `amount: Long` (`> 0` dan `<= 1_000_000_000_000L`)
   - `dateEpochMs: Long`
   - `monthKey: String` (`YYYY-MM`, indexed)
   - `status: String` (`"DONE"` atau `"PLANNED"`)
   - `isRecurring: Boolean` (reserved untuk fase recurring)
   - `updatedAtEpochMs: Long`
   - `isDeleted: Boolean`

4. **`budgets`**
   - `categoryId: String` (PK)
   - `monthKey: String` (PK, `YYYY-MM`)
   - `limitAmount: Long` (`>= 0` dan `<= 1_000_000_000_000L`; `0` = reset/hapus budget)
   - `updatedAtEpochMs: Long`

### 5.2 Aturan Validasi & Formatting (Parity Web)
- **Nominal transaksi (`validateAmount`)**: `amount > 0 && amount <= 1_000_000_000_000L`.
- **Nominal budget (`validateBudgetAmount`)**: `amount >= 0 && amount <= 1_000_000_000_000L`.
- **Format uang**: Rupiah `id-ID` tanpa desimal (`Rp 1.250.000`), input field pakai pemisah ribuan titik (`1.250.000`).
- **Indikator Budget**:
  - Hijau: `<= 80%`
  - Kuning/Amber: `81% – 100%`
  - Merah: `> 100%`
- **Format Backup JSON (`schemaVersion = 1`)**:
  ```json
  {
    "schemaVersion": 1,
    "exportedAtEpochMs": 1796280000000,
    "categories": [],
    "incomes": [],
    "expenses": [],
    "budgets": []
  }
  ```
  Import mendukung mode **Replace All** atau **Merge by ID (newest `updatedAtEpochMs` wins)** dalam satu transaksi atomik Room.

---

## 6. Sistem Tema Material 3 (Preset Warna)

Detail lengkap token warna, tipografi, bentuk, dan komponen ada di [`mobile/DESIGN.md`](./DESIGN.md).

- **Mode Tema**: `SYSTEM` | `LIGHT` | `DARK`
- **Pilihan Preset Warna (Accent Color Picker di Settings, tanpa ikut wallpaper):**
  - `ROYAL_BLUE` (default — selaras web `remaster/` `#2563EB` / `#3B82F6`)
  - `EMERALD`
  - `INDIGO`
  - `TEAL`
  - `AMBER`
  - `ROSE`
- **Semantic Finance Colors** (konsisten di semua preset):
  - Income / Budget Aman (`<= 80%`) → Hijau
  - Warning Budget (`81–100%`) → Kuning/Amber
  - Expense / Over Budget (`> 100%`) → Merah

---

## 7. Roadmap Eksekusi Bertahap

- [x] **Fase 0 — Planning & Repo Handoff**
  - Buat branch `feat/mobile-kmp-app` & push `mobile/PLAN.md`.
- [ ] **Fase 1 — Scaffold KMP + Data Layer**
  - Setup Gradle KMP (`androidTarget`, `iosArm64`, `iosSimulatorArm64`), Compose Multiplatform, Room KMP + KSP + `BundledSQLiteDriver`, `kotlinx.serialization`, `kotlinx.datetime`, Koin.
  - Implementasi Entities, DAOs, Pre-seeder, `FinanceRepository`, `Validators`, `RupiahFormatter`, `JsonBackupManager`, dan unit test di `commonTest`.
- [ ] **🚧 CHECKPOINT — Pasang Skill FE (Uizze + Hallmark) & Koneksi Figcraft**
  - Install skill Uizze (`uizze.com` + opsional MCP) & Hallmark (`npx skills add nutlope/hallmark -g`).
  - Koneksikan Figcraft dan finalisasi token `ui/theme/` + wireframe 5 tab.
- [ ] **Fase 2 — Design System & Navigation Shell**
  - Implementasi `ui/theme/` (M3 + 6 preset accent color + Light/Dark/System).
  - Bottom Navigation Bar (Dashboard, Income, Expense, Budget, Reports) + FAB Quick Add + Month Selector + Settings.
- [ ] **Fase 3 — Fitur Inti (Parity Penuh Web)**
  - Dashboard (KPI grid, Rasio Tabungan, Pie Chart, recent transactions, Quick Add).
  - Income CRUD & Expense CRUD (filter, search, toggle `DONE`/`PLANNED`).
  - Budget (limit per kategori + progress bar 3 warna).
  - Reports (tren multi-bulan + rekap kategori tahunan).
  - Custom Categories (CRUD + 29 icon + color picker, proteksi `isDefault`).
- [ ] **Fase 4 — Export/Import JSON & Polish**
  - Integrasi Android SAF untuk export/import file `.json`.
  - Empty states, live currency input masking (`50.000`), animasi transisi.
- [ ] **Fase 5 — Verifikasi, Build APK & Persiapan iOS**
  - Jalankan `./gradlew :composeApp:testDebugUnitTest` dan `./gradlew :composeApp:assembleDebug`.
  - Uji manual di Android Emulator / device fisik.
  - Opsional: tambah GitHub Actions workflow build APK untuk `mobile/`.
