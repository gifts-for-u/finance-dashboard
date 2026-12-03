---
name: "Finance Dashboard Mobile"
description: "Clean Soft Fintech design system for Finance Dashboard KMP + Compose Multiplatform (Android-first, iOS-ready, local-only, Material 3 with user-selectable accent presets)."
platform: "Kotlin Multiplatform (Compose Multiplatform / Material 3)"
spec: "https://github.com/google-labs-code/design.md"

colors:
  primary: "#2563EB"
  onPrimary: "#F8FAFC"
  primaryContainer: "#DBEAFE"
  onPrimaryContainer: "#1E3A8A"
  secondary: "#F1F5F9"
  onSecondary: "#0F172A"
  background: "#F7F9FE"
  surface: "#FFFFFF"
  surfaceVariant: "#F1F5F9"
  onSurface: "#0F172A"
  onSurfaceMuted: "#64748B"
  outline: "#E2E8F0"
  destructive: "#EF4444"
  onDestructive: "#F8FAFC"

  dark:
    primary: "#3B82F6"
    onPrimary: "#0F172A"
    primaryContainer: "#1E3A8A"
    onPrimaryContainer: "#DBEAFE"
    secondary: "#2B3140"
    onSecondary: "#F8FAFC"
    background: "#131720"
    surface: "#1D222D"
    surfaceVariant: "#262C3A"
    onSurface: "#F8FAFC"
    onSurfaceMuted: "#94A3B8"
    outline: "#303645"
    destructive: "#EF4444"
    onDestructive: "#F8FAFC"

  presets:
    royal-blue:
      label: "Royal Blue"
      lightPrimary: "#2563EB"
      darkPrimary: "#3B82F6"
      lightContainer: "#DBEAFE"
      darkContainer: "#1E3A8A"
    emerald:
      label: "Emerald"
      lightPrimary: "#059669"
      darkPrimary: "#34D399"
      lightContainer: "#D1FAE5"
      darkContainer: "#064E3B"
    indigo:
      label: "Indigo"
      lightPrimary: "#4F46E5"
      darkPrimary: "#818CF8"
      lightContainer: "#E0E7FF"
      darkContainer: "#312E81"
    teal:
      label: "Teal"
      lightPrimary: "#0D9488"
      darkPrimary: "#2DD4BF"
      lightContainer: "#CCFBF1"
      darkContainer: "#134E4A"
    amber:
      label: "Amber"
      lightPrimary: "#D97706"
      darkPrimary: "#FBBF24"
      lightContainer: "#FEF3C7"
      darkContainer: "#78350F"
    rose:
      label: "Rose"
      lightPrimary: "#E11D48"
      darkPrimary: "#FB7185"
      lightContainer: "#FFE4E6"
      darkContainer: "#881337"

  semantic:
    income: "#10B981"
    expense: "#EF4444"
    budgetSafe: "#10B981"
    budgetWarn: "#F59E0B"
    budgetOver: "#EF4444"
    planned: "#64748B"

  defaultCategories:
    kebutuhan-dapur: "#FF647C"
    kebutuhan-rumah: "#4BC0C0"
    transportasi: "#94A3B8"
    lainnya: "#94A3B8"

typography:
  fontFamily: "Plus Jakarta Sans, Google Sans Flex, sans-serif"
  monoFontFamily: "Geist Mono, monospace"
  sizes:
    display: "28sp"
    headline: "22sp"
    title: "17sp"
    body: "14sp"
    label: "12sp"
    overline: "11sp"
    amountHero: "28sp"
    amountCard: "18sp"
    amountRow: "15sp"
  weights:
    regular: 400
    medium: 500
    semibold: 600
    bold: 700

spacing:
  xxs: "4dp"
  xs: "8dp"
  sm: "12dp"
  md: "16dp"
  lg: "20dp"
  xl: "24dp"
  xxl: "32dp"

rounded:
  sm: "12dp"
  md: "16dp"
  lg: "24dp"
  xl: "32dp"
  full: "9999dp"

elevation:
  flat: "0dp"
  card: "1dp"
  fab: "4dp"
  sheet: "8dp"
---

# Finance Dashboard Mobile — Design System (`DESIGN.md`)

## 1. Overview

Finance Dashboard Mobile adalah aplikasi *personal finance* lokal-pertama (tanpa login, langsung masuk Dashboard) dengan arah estetika **Clean Soft Fintech** yang selaras dengan DNA visual web `remaster/`.

- **Mood & Kepribadian:** Tenang, lapang, fokus angka, bebas gangguan (*zero clutter*). Pengguna harus dapat membaca kondisi *cashflow* bulanan dalam **5 detik** sejak membuka aplikasi.
- **Prinsip Utama:**
  1. **Instant Clarity:** Angka nominal, rasio tabungan, dan status budget selalu menjadi fokus visual pertama di atas dekorasi.
  2. **Soft & Tactile:** Permukaan kartu lega dengan sudut membulat (`24dp`–`32dp`), tombol utama berbentuk *pill*, dan jarak bernapas yang nyaman untuk jempol (*thumb-friendly*).
  3. **Token-Driven & Tweakable:** Seluruh token warna, tipografi, dan bentuk terisolasi di `ui/theme/` agar mudah disempurnakan dengan **Uizze**, **Hallmark**, dan **Figcraft** tanpa menyentuh layer data Room KMP.

---

## 2. Colors

Sistem warna dibangun di atas **Material 3** dengan dua lapis yang **tidak boleh saling menimpa**:

### 2.1 Theme Mode & Accent Presets
- Mendukung 3 mode: `SYSTEM`, `LIGHT`, dan `DARK` (tersimpan di preferences lokal).
- **Bukan Wallpaper Dynamic Color:** Pengguna memilih sendiri dari **6 preset warna tema** di Settings:
  - **Royal Blue** (Default — selaras dengan primary web `remaster/` `#2563EB` / `#3B82F6`).
  - **Emerald**, **Indigo**, **Teal**, **Amber**, **Rose**.
- Preset hanya mengganti peran aksen (`primary`, `onPrimary`, `primaryContainer`, `onPrimaryContainer`, fokus ring, dan active tab indicator).
- Surface & background tetap netral-dingin (`#F7F9FE` / `#FFFFFF` di Light; `#131720` / `#1D222D` di Dark) agar angka tetap bersih dan tidak "becek" warna.

### 2.2 Semantic Finance Colors (Fixed)
Warna semantik keuangan **bersifat tetap di semua preset** agar sinyal finansial tidak pernah ambigu:
- **Income / Pemasukan:** `semantic.income` (`#10B981`).
- **Expense / Pengeluaran:** `semantic.expense` (`#EF4444`).
- **Budget Status:**
  - `<= 80%` terpakai → `semantic.budgetSafe` (`#10B981` — Hijau).
  - `81% – 100%` terpakai → `semantic.budgetWarn` (`#F59E0B` — Amber).
  - `> 100%` terpakai → `semantic.budgetOver` (`#EF4444` — Merah).
- **Status Planned:** `semantic.planned` (`#64748B` — netral muted, badge *outlined*).

### 2.3 Kontras & Aksesibilitas
- Teks utama (`onSurface` di atas `surface`) dan tombol utama (`onPrimary` di atas `primary`) wajib memenuhi minimal **WCAG 2.2 AA (4.5:1)** di mode Light maupun Dark.
- Jangan menaruh teks warna terang di atas `budgetWarn` (`#F59E0B`) tanpa kontras gelap; gunakan teks gelap (`#0F172A`) atau container lembut.

---

## 3. Typography

Menggunakan pairing yang konsisten dengan web `remaster/`:
- **UI & Headings:** `Plus Jakarta Sans` (atau `Google Sans Flex` jika tersedia di bundle `composeResources/font`), fallback sistem sans-serif.
- **Angka & Nominal Rupiah:** `Geist Mono` dengan `fontFeatureSettings = "tnum"` (*tabular numbers*) wajib aktif pada setiap nilai mata uang, persentase, dan label sumbu chart agar digit sejajar vertikal.

### Skala Tipografi
| Role | Size | Weight | Line Height | Penggunaan |
|---|---|---|---|---|
| `display` / `amountHero` | `28sp` | Bold (`700`) | `34sp` | Saldo / selisih utama di Hero Card Dashboard (`Geist Mono`). |
| `headline` | `22sp` | Bold (`700`) | `28sp` | Judul halaman & total KPI utama. |
| `title` / `amountCard` | `17–18sp` | SemiBold (`600`) | `24sp` | Judul kartu, nominal kartu KPI, judul Bottom Sheet. |
| `body` | `14sp` | Medium (`500`) | `20sp` | Deskripsi transaksi, isi form, teks sekunder. |
| `amountRow` | `15sp` | Bold (`700`) | `20sp` | Nominal tiap baris transaksi (`Geist Mono`, rata kanan). |
| `label` | `12sp` | SemiBold (`600`) | `16sp` | Label Bottom Nav, chip filter, status badge. |
| `overline` | `11sp` | Bold (`700`) | `14sp` | Label seksi & label input (`UPPERCASE`, letter-spacing `1.2sp`, warna `onSurfaceMuted`). |

---

## 4. Layout

- **Base Grid:** Kelipatan `4dp` (`8dp`, `12dp`, `16dp`, `20dp`, `24dp`).
- **Screen Padding:** `16dp` horizontal standar di semua layar; jarak antar section `20dp`; jarak antar kartu di list `12dp`.
- **Navigasi Utama:**
  - **Top Bar:** Month Selector (`< Maret 2026 >`) yang menempel rapi di atas layar Dashboard, Income, Expense, dan Budget, disertai tombol ikon **Settings** (tema preset, kategori, backup JSON).
  - **Bottom Navigation Bar (5 Tab):** `Dashboard`, `Income`, `Expense`, `Budget`, `Reports`. Gunakan label ringkas 1 kata + ikon Lucide/Material Rounded.
  - **FAB Quick Add:** Floating Action Button di kanan bawah (hanya di Dashboard, Income, Expense) untuk membuka **Modal Bottom Sheet** tambah transaksi cepat tanpa pindah halaman.
- **Safe Areas & Edge-to-Edge:**
  - Wajib menghormati `WindowInsets.statusBars`, `navigationBars`, dan `ime` (keyboard) untuk Android edge-to-edge dan iOS home indicator.
  - Tambahkan bottom content padding ekstra (`88dp`) pada `LazyColumn` agar item terakhir tidak tertutup FAB atau Bottom Bar.

---

## 5. Elevation & Depth

Mengikuti gaya **Soft Tonal Layering** — hindari drop shadow tebal yang terlihat kotor di dark mode:
- **Lapisan 0 (`0dp`):** Canvas `background` (`#F7F9FE` Light / `#131720` Dark).
- **Lapisan 1 (`1dp` + Border `1dp` `outline`):** Kartu KPI, kartu chart, kartu budget, dan container list menggunakan `surface` dengan border halus `1dp` (`#E2E8F0` Light / `#303645` Dark).
- **Lapisan 2 (`4dp`):** FAB Quick Add dengan bayangan halus berwarna aksen ringan.
- **Lapisan 3 (`8dp`):** Modal Bottom Sheet & Dialog dengan scrim `rgba(15, 23, 42, 0.45)`.

---

## 6. Shapes

Sudut membulat yang konsisten menjadi ciri khas **Clean Soft Fintech**:
- **Hero KPI Card (Dashboard):** `32dp` (`rounded.xl`).
- **Standard Card, Chart Card, Form Input, Bottom Sheet top corners:** `24dp` (`rounded.lg`).
- **List Item Container, Filter Chip, Category Tile:** `16dp` (`rounded.md`).
- **Small Badge / Progress Track:** `12dp` (`rounded.sm`) atau `full`.
- **Primary / Destructive CTA Button, Status Pill (`Done`/`Planned`), FAB:** `full` (`9999dp` / `CircleShape`).

---

## 7. Motion & Micro-interaction

- **Kurva & Durasi:** Gunakan easing *Material 3 Emphasized* (`FastOutSlowInEasing` / spring damping ratio `0.85f`, stiffness medium) dengan durasi singkat `180ms`–`280ms` agar terasa responsif untuk pencatatan harian.
- **Tactile Feedback:**
  - Tombol utama & kartu interaktif mengecil halus saat ditekan (`scale = 0.97f`).
  - Toggle status Expense (`Done` ↔ `Planned`) disertai transisi warna badge halus (`animateColorAsState`) + haptic feedback ringan (`HapticFeedbackType.TextHandleMove`).
- **Chart & Progress:** Progress bar Budget dan Pie/Donut Chart menganimasikan sweep/fill saat bulan berubah (`300ms`).
- **Aksesibilitas:** Hormati preferensi sistem *Reduce Motion* (matikan animasi non-esensial bila aktif).

---

## 8. Voice & Content Strategy

- **Gaya Bahasa:** **Bahasa Indonesia + istilah fintech Inggris populer (mix)** yang ringkas, jelas, dan langsung ke inti — tanpa bahasa kaku birokratis.
- **Terminologi Kanonis:**
  | Konsep | Istilah Dipakai | Hindari |
  |---|---|---|
  | Beranda ringkasan | **Dashboard** | Beranda Utama |
  | Arus kas | **Cashflow** | Aliran Uang |
  | Pemasukan | **Pemasukan** / tab **Income** | Pendapatan Kotor |
  | Pengeluaran | **Pengeluaran** / tab **Expense** | Belanja |
  | Anggaran | **Budget** | Plafon |
  | Rasio tabungan | **Rasio Tabungan** | Persentase Simpanan |
  | Status transaksi | **Done** / **Planned** | Sudah Dibayar / Belum |
  | Tambah cepat | **Tambah Transaksi** | Buat Entri Baru |
- **Kapitalisasi:** *Sentence case* untuk tombol, toast, dan empty state (`"Simpan pengeluaran"`, `"Budget bulan ini belum diatur"`). *UPPERCASE* khusus `overline` label kecil.
- **Format Angka & Tanggal:**
  - Mata uang: `Rp 1.250.000` (tanpa `,00`, pemisah ribuan titik).
  - Input angka: live masking pemisah titik (`50.000`).
  - Tanggal: format pendek Indonesia (`1 Mar 2026`).
- **Empty States:** Selalu beri pesan singkat + 1 CTA langsung (mis. *"Belum ada pengeluaran di bulan ini."* + tombol *"Tambah Pengeluaran"*).

---

## 9. Components

Seluruh komponen ditempatkan di `commonMain/kotlin/.../ui/components/` dalam bentuk stateless Composable:

1. **Hero Cashflow Card (`32dp`)**
   - Menampilkan **Selisih / Net Cashflow** (`amountHero`, `Geist Mono`), indikator **Rasio Tabungan (%)** berwarna semantik, serta ringkasan 2 kolom **Pemasukan** & **Pengeluaran**.
2. **KPI StatCard (`24dp`)**
   - Label `overline` + nilai `amountCard` (`Geist Mono`) + ikon kategori dalam lingkaran container lembut (`40dp`).
3. **Category Donut / Pie Chart Card (`24dp`)**
   - Menampilkan distribusi pengeluaran per kategori + total di tengah donut + daftar legend ringkas (warna kategori, nama, persentase, nominal).
4. **Transaction Row (`16dp`)**
   - Kiri: ikon kategori (`40dp` container warna kategori 12% alpha). Tengah: judul/deskripsi (`body`) + subteks kategori & tanggal (`label`, `onSurfaceMuted`). Kanan: nominal (`amountRow`, `Geist Mono`) + pill toggle `Done`/`Planned` khusus Expense.
5. **Budget Progress Card (`24dp`)**
   - Header: ikon + nama kategori + sisa/kelebihan nominal. Tengah: progress bar tinggi `8dp` (`full` radius) dengan warna dinamis (`≤80%` hijau, `81–100%` amber, `>100%` merah). Footer: terpakai vs limit (`Geist Mono`).
6. **Currency Input Field (`24dp`)**
   - Prefix `Rp` muted + input `Geist Mono` Bold dengan live dot masking (`50.000`), border highlight saat fokus, pesan error inline bila `<= 0` atau `> 1.000.000.000.000`.
7. **Quick Add Bottom Sheet (`24dp` top)**
   - Segmented switch **Expense / Income**, Currency Input Field, Category Picker (chip horizontal + modal 29 icon), Date Picker, status `Done`/`Planned`, dan 1 tombol pill penuh di bawah.
8. **Settings — Theme Preset & JSON Backup**
   - Picker mode (`System` / `Light` / `Dark`) + grid 6 swatch lingkaran preset warna (tanda centang pada aktif).
   - Kartu **Backup & Restore JSON** dengan 2 aksi jelas: *Export JSON* dan *Import JSON* (dialog konfirmasi Replace vs Merge).

---

## 10. Do's and Don'ts

- **DO** gunakan `Geist Mono` + `tabular-nums` (`tnum`) untuk **semua** nominal Rupiah, persentase budget, dan angka KPI.
- **DO** batasi maksimal **1 primary pill CTA** per layar atau Bottom Sheet agar fokus pengguna jelas.
- **DO** jaga warna semantik keuangan (hijau/amber/merah) tetap konsisten meski user mengganti preset tema (mis. saat preset `Rose` atau `Amber` aktif).
- **DO** sediakan touch target minimal `48dp × 48dp` untuk semua tombol, month arrows, dan toggle `Done`/`Planned`.
- **DO** isolasi seluruh token warna, tipografi, dan radius di `ui/theme/` agar perubahan dari **Uizze**, **Hallmark**, atau **Figcraft** cukup di satu tempat.
- **DON'T** gunakan wallpaper Dynamic Color Android (`dynamicLightColorScheme`) sebagai default — selalu ikuti preset pilihan user.
- **DON'T** mencampur sudut tajam (`4dp`) dengan kartu rounded `24dp`/`32dp` dalam satu hirarki.
- **DON'T** menumpuk drop shadow tebal di dark mode; gunakan surface contrast + hairline border `1dp`.
- **DON'T** memblokir pengguna dengan layar login/onboarding panjang — aplikasi harus langsung membuka Dashboard bulan berjalan.
- **DON'T** menaruh logika query Room atau kalkulasi agregasi langsung di dalam Composable UI.
