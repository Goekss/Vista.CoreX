# 🇩🇪 Vista.CoreX (Saas.CoreX) — B2B SaaS-Plattform für KMU

> **🏢 Zielgruppe & Fokus:** **Vista.CoreX ist speziell für kleine und mittlere Unternehmen (KMU)** konzipiert. Es bietet eine schlanke, kosteneffiziente und sofort einsatzbereite All-in-One-Verwaltungsplattform für den DACH-Markt.

[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![SignalR](https://img.shields.io/badge/SignalR-Realtime-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-CoreX--Demo-success?logo=github)](https://goekss.github.io/CoreX-Demo/)
[![License](https://img.shields.io/badge/License-Proprietary-blue.svg)]()

---

## 🌐 Live-Demo (GitHub Pages)

Die interaktive Demo-Version der Benutzeroberfläche kann direkt über folgenden Link aufgerufen werden:

👉 **[https://goekss.github.io/CoreX-Demo/](https://goekss.github.io/CoreX-Demo/)**

> ℹ️ **Hinweis zur Demo:** Die Demo wird extern (separates Repository) gehostet; **dieses Repository enthält keine Mock-Konfiguration**. Für den vollen Funktionsumfang (2FA per E-Mail, echte SignalR-WebSockets, Datei-Uploads und PDF-Generierung) folgen Sie der lokalen Installationsanleitung mit laufendem Vista.Core Backend.

---

## 🎯 Zweck und Funktionsumfang (Für KMU)

Kleine und mittlere Unternehmen benötigen oft keine überdimensionierten, schwerfälligen Enterprise-ERP-Systeme. **Vista.CoreX** bündelt alle täglichen Kernprozesse in einer einzigen, reaktionsschnellen Weboberfläche:

* **Mandantenfähigkeit (Multi-Tenant):** Strikte Datenisolierung über `X-Mandant-Id`-Header und JWT-Claims.
* **Kunden- & Filialverwaltung:** Kundenstamm, Niederlassungen (`Filiale`) und direkte Ansprechpartner (`Ansprechpartner`).
* **Projekt- & Aufgabenmanagement:** Zuweisung von Mitarbeitern, Statusverfolgung und Projektzuordnung. *(Meilensteine und Budgetierung werden vom Backend geliefert; in diesem Frontend nicht eigenständig implementiert.)*
* **Support-Ticket-System:** Mehrstufige Tickets, interne Notizen und vollständiger Nachrichtenverlauf.
* **Echtzeit-Kommunikation (Chat):** Integrierter Team- und Raum-Chat auf Basis von SignalR WebSockets inklusive Online-Statusanzeige.
* **KI-Assistent (ViKa):** Streaming-RAG-Chat-Assistent über SignalR (`/hubs/vika`) inklusive Freigabe-Panel für Aktionen (`/api/vikaadmin`).
* **Dokumenten- & Berichtswesen (Berichte):** Upload, Download, Versionierung sowie Export nach PDF und CSV.
* **Abonnement & Abrechnung:** SaaS-Tarife (Plan, Status, Preis/Zeitraum) und Zahlungshistorie. *(Nutzungslimits/Kontingente werden vom Backend verwaltet; das Frontend zeigt sie nicht eigenständig an.)*
* **Mehrsprachigkeit (i18n):** Vollständige Unterstützung für Deutsch (DE), Englisch (EN), Französisch (FR) und Italienisch (IT).
* **Modernes Design:** Dunkel-/Hellmodus (Dark/Light Mode) und responsive Darstellung für Mobil- und Desktop-Geräte.

---

## 🔗 Backend-Integration (Vista.Core .NET Web API)

Das Frontend arbeitet nahtlos mit dem **Vista.Core** (.NET 8/9 Web API) Backend zusammen:

* **Sicherheit & Authentifizierung:** ASP.NET Core Identity + JWT (In-Memory Access Token) + HttpOnly Cookie (Refresh Token).
* **SignalR Hubs:** `ChatHub` (`/hubs/chat`), `BenachrichtigungHub` (`/hubs/benachrichtigung`) und der ViKa-Chat-Hub (`/hubs/vika`).
* **Fehlerbehandlung:** RFC 7807 Problem Details und Validierungsfehler werden standardisiert als `ApiError` verarbeitet.

### 🔌 Backend-Modus

> ℹ️ **Hinweis:** Dieses Repository enthält **keinen** eingebauten Mock-Modus. Das Flag `VITE_USE_MOCK` steht nur in `.env.example` und wird vom Anwendungscode nicht gelesen; die App kommuniziert ausschließlich mit der Vista.Core Backend API (`VITE_API_BASE_URL` / `VITE_API_URL`, Standard `http://localhost:8080/api`).

---

## 🔐 Authentifizierungsablauf (Auth Flow)

```text
[1. Login-Formular] ──> POST /api/auth/login { email, password }
       │
       ▼ (2FA-Code wird per E-Mail gesendet)
[2. /verify Seite]  ──> POST /api/auth/verify { email, code }
       │
       ▼ (Erfolgreich)
[Access Token]      ──> Nur im Arbeitsspeicher (RAM / In-Memory) gegen XSS
[Refresh Token]     ──> HttpOnly, Secure Cookie (Browser-gesteuert)
       │
       ▼
[Geschützte Routen] ──> Header: Authorization: Bearer <token>
       │
       ▼ (Bei Token-Ablauf - 401 Unauthorized)
[Silent Refresh]    ──> POST /api/auth/refresh ──> Automatische Erneuerung
```

> 📄 Ausführliche Dokumentation: **[Doc/AuthFlow.md](Doc/AuthFlow.md)**

---

## 📁 Projektstruktur (Modulare Feature-Architektur)

```text
src/
├── api/                   # REST-API-Services (axiosClient, authApi, kundeApi, benutzerApi etc.)
├── components/            # Modulare & wiederverwendbare Feature-Komponenten
│   ├── benutzer/          # 👤 Benutzer-Module (BenutzerModal, BenutzerViewModal, LockedUsersPanel)
│   ├── chat/              # 💬 Chat-Module (ChatSidebar, ChatMessageItem, ChatInput, chatUtils)
│   ├── dashboard/         # 📊 Dashboard-Widgets (StatCard, ChartCard, RecentTickets, PriorityBreakdown)
│   ├── kunden/            # 🏢 Kunden-Module (KundeModal, AnsprechpartnerModal, KundeProjekteModal)
│   ├── layout/            # 📐 App-Shell (MainLayout, Sidebar, Header, ThemeSettingsPanel)
│   └── shared/            # 🧩 Globale UI-Komponenten (ErrorBoundary, ProtectedRoute, DataTable, VikaChat/)
├── hooks/                 # Custom React Hooks (useAuth, useLanguage, usePermission, useSignalR, useVikaChat, useVikaAktionen)
├── pages/                 # Schlanke Seiten-Controller (Dashboard, Kunden, Benutzer, Chat, NotFound)
├── styles/                # Modulare CSS-Stylesheets
├── theme.css              # Globales Design-System & CSS-Tokens
├── App.jsx                # Routing & RBAC (Role-Based Access Control)
└── main.jsx               # React-Root & ErrorBoundary-Kapselung
```

> 📄 Ausführliche Strukturübersicht: **[Doc/FileStructure.md](Doc/FileStructure.md)**

---

## 🛠️ Installation und Start

```bash
# 1. Repository klonen
git clone https://github.com/Goekss/Vista.CoreX.git
cd Vista.CoreX

# 2. Abhängigkeiten installieren
npm install

# 3. Umgebungsvariablen anlegen
cp .env.example .env

# 4. Entwicklungsserver starten
npm run dev
```

Der Server ist standardmäßig unter `http://localhost:5173` erreichbar.

### 4. Tests & Linting

* **Unit-Tests:** Vitest + Testing Library (jsdom) mit **41 Tests** in 5 Dateien (kritische Kernbereiche: `axiosClient`, `errorHandler`, `usePermission`, `useAuth`, `ProtectedRoute`). Alle 41 Tests sind grün.
  * `npm test` — einmaliger Lauf
  * `npm run test:watch` — Watch-Modus
  * `npm run test:coverage` — Coverage-Bericht (v8)
* `npm run lint` (ESLint) ist als Qualitätsprüfung vorhanden; der aktuelle Stand meldet noch Lint-Fehler, die noch behoben werden müssen.

---

## 🛡️ Sicherheit & Fehlerbehandlung

* **Global Error Boundary:** [ErrorBoundary.jsx](src/components/shared/ErrorBoundary.jsx) fängt unerwartete Rendering-Fehler ab und verhindert weiße Bildschirme.
* **404-Seite:** Benutzerfreundliche Seite [NotFound.jsx](src/pages/NotFound.jsx) für nicht existierende Routen.
* **OWASP Token-Sicherheit:** Access Token werden niemals im `localStorage` gespeichert; sie verbleiben im RAM mit HttpOnly Silent Refresh.
* **Logging:** API-Fehler werden überwiegend nur im Entwicklungsmodus (`import.meta.env.DEV`) in der Konsole ausgegeben; Tokens/Zugangsdaten werden nicht geloggt. *(Einige Seiten-Ebene-Fehlerlogs sind noch nicht DEV-geschaltet; siehe `Berichte.jsx`.)*

---

# 🇹🇷 Vista.CoreX (Saas.CoreX) — KOBİ'ler İçin Kurumsal SaaS Platformu

> **🏢 Hedef Kitle & Odak:** **Aslında bu proje, özellikle Küçük ve Orta Ölçekli Şirketler (KOBİ / KMU) için uygundur.** Ağır ve maliyetli kurumsal ERP sistemlerinin karmaşasından uzak; hızlı, modern ve hepsi-bir-arada bir yönetim altyapısı sunar.

[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![SignalR](https://img.shields.io/badge/SignalR-Realtime-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-CoreX--Demo-success?logo=github)](https://goekss.github.io/CoreX-Demo/)
[![License](https://img.shields.io/badge/License-Proprietary-blue.svg)]()

---

## 🌐 Canlı Demo (Live Demo)

Uygulamanın statik GitHub Pages demosunu aşağıdaki bağlantıdan anında inceleyebilirsiniz:

👉 **[https://goekss.github.io/CoreX-Demo/](https://goekss.github.io/CoreX-Demo/)**

> ℹ️ **Demo Bilgisi:** Canlı demo harici olarak (ayrı bir depodan) yayınlanmaktadır; **bu depo hiçbir mock konfigürasyonu içermez**. Gerçek backend entegrasyonu ile tüm özellikleri (2FA e-posta onayı, gerçek zamanlı SignalR chat, rapor indirme ve logo yükleme) test etmek için yerel kurulum adımlarını takip ediniz.

---

## 🎯 Proje Amacı ve Kapsamı (KOBİ Odaklı)

Küçük ve orta ölçekli işletmelerin dijitalleşme sürecinde ihtiyaç duyduğu tüm operasyonel fonksiyonlar tek çatı altında toplanmıştır:

* **Çok Kiracılı (Multi-Tenant) Mimari:** `X-Mandant-Id` başlığı ve JWT tabanlı tam kiracı izolasyonu.
* **Müşteri & Şube Yönetimi:** Müşteri portföyü, bağlı şubeler (`Filiale`) ve yetkili iletişim kişileri (`Ansprechpartner`).
* **Proje & Görev Takibi:** Personele atanan projeler, aşamalar, durum güncellemeleri ve teslim takibi. *(Kilometre taşı/bütçe alanları backend tarafından sağlanır; bu frontend'de ayrıca uygulanmaz.)*
* **Destek & Bildirim Sistemi (Ticket):** Çok seviyeli destek talepleri, mesajlaşma geçmişi ve iç notlar.
* **Gerçek Zamanlı İletişim (Chat):** SignalR WebSocket altyapısı ile online/offline durumları, genel ve oda bazlı anlık mesajlaşma.
* **Yapay Zeka Asistanı (ViKa):** SignalR (`/hubs/vika`) üzerinden akış (streaming) destekli RAG sohbet asistanı ve eylem onay paneli (`/api/vikaadmin`).
* **Belge & Raporlama (Berichte):** PDF ve CSV dışa aktarımı, belge versiyonlama ve güvenli dosya transferi.
* **SaaS Abonelik & Ödeme:** Paketler (plan, durum, fiyat/dönem) ve ödeme hareketleri. *(Kotalar/kullanım limitleri backend tarafından yönetilir; bu frontend bunları ayrıca göstermez.)*
* **Çok Dilli Altyapı (i18n):** Almanca (DE), İngilizce (EN), Fransızca (FR) ve İtalyanca (IT) tam dil desteği.
* **Karanlık/Aydınlık Tema:** Modern, göz yormayan ve mobil uyumlu CSS değişkenleri tabanlı tema motoru.

---

## 🔗 Backend ile İlişki (Vista.Core .NET API)

Vista.CoreX ön yüzü, **Vista.Core** (.NET 8/9 Web API) backend servisiyle tam entegre çalışacak şekilde tasarlanmıştır:

* **Kimlik Doğrulama:** ASP.NET Core Identity + JWT (Access Token) + HttpOnly Cookie (Refresh Token).
* **Gerçek Zamanlı Hub'lar:** `ChatHub` (`/hubs/chat`), `BenachrichtigungHub` (`/hubs/benachrichtigung`) ve ViKa sohbet hub'ı (`/hubs/vika`).
* **Tenant Ayrımı:** Her istekte çözümlenen kiracı ID'si (`X-Mandant-Id`) backend DbContext filtrelerine otomatik iletilir.
* **Hata Yönetimi:** Backend Problem Details veya Validation formatındaki hatalar standart `ApiError` nesnelerine dönüştürülür.

### 🔌 Backend Modu

> ℹ️ **Not:** Bu depo **gömülü bir mock modu içermez**. `VITE_USE_MOCK` değişkeni yalnızca `.env.example` içinde bulunur ve uygulama kodu tarafından okunmaz; uygulama yalnızca Vista.Core Backend API ile haberleşir (`VITE_API_BASE_URL` / `VITE_API_URL`, varsayılan `http://localhost:8080/api`).

---

## 🔐 Kimlik Doğrulama Akışı (Auth Flow)

```text
[Kullanıcı Girişi] ──> POST /api/auth/login
       │
       ▼ (2FA Kodu E-postaya Gönderilir)
[/verify Sayfası] ──> POST /api/auth/verify { email, code }
       │
       ▼ (Başarılı)
[JWT Access Token] ──> RAM (In-Memory) Saklanır (XSS Koruması)
[Refresh Token]    ──> HttpOnly, Secure Cookie (Tarayıcı Yönetir)
       │
       ▼
[Korumalı Rotalar] ──> Header: Authorization: Bearer <token>
       │
       ▼ (Token Süresi Dolduğunda - 401)
[Silent Refresh]   ──> POST /api/auth/refresh ──> Otomatik Token Yenileme
```

> 📄 Detaylı akış şeması, yetkilendirme rolleri (RBAC) ve güvenlik mimarisi için: **[Doc/AuthFlow.md](Doc/AuthFlow.md)**

---

## 📁 Proje Dosya Yapısı (Modüler Feature Mimarisi)

```text
src/
├── api/                   # Backend REST API entegrasyon servisleri (axiosClient, authApi, kundeApi...)
├── components/            # Modüler & Yeniden kullanılabilir Feature bileşenleri
│   ├── benutzer/          # 👤 Personel modülleri (BenutzerModal, BenutzerViewModal, LockedUsersPanel)
│   ├── chat/              # 💬 Canlı mesajlaşma (ChatSidebar, ChatMessageItem, ChatInput, chatUtils)
│   ├── dashboard/         # 📊 Dashboard widget'ları (StatCard, ChartCard, RecentTickets, PriorityBreakdown)
│   ├── kunden/            # 🏢 Müşteri modülleri (KundeModal, AnsprechpartnerModal, KundeProjekteModal)
│   ├── layout/            # 📐 Sayfa iskeleti (MainLayout, Sidebar, Header, ThemeSettingsPanel)
│   └── shared/            # 🧩 Ortak bileşenler (ErrorBoundary, ProtectedRoute, DataTable, LoadingSpinner, VikaChat/)
├── hooks/                 # Özel React kancaları (useAuth, useLanguage, usePermission, useSignalR, useVikaChat, useVikaAktionen)
├── pages/                 # İnce Sayfa Denetleyicileri (Dashboard, Kunden, Benutzer, Chat, NotFound vb.)
├── styles/                # Modüler CSS stil dosyaları
├── theme.css              # Global CSS değişkenleri ve tema sistemi
├── App.jsx                # Rota yönetimi ve rol bazlı erişim denetimi (RBAC)
└── main.jsx               # Kök React montajı ve ErrorBoundary koruması
```

> 📄 Tüm dosya ve modüllerin detaylı açıklamaları için: **[Doc/FileStructure.md](Doc/FileStructure.md)**

---

## 🛠️ Kurulum ve Çalıştırma (Setup / Run)

### 1. Gereksinimler
* **Node.js**: v20.19.0 veya v22.12.0+ (Vite 8 gereksinimi)
* **npm**: v9.0.0 veya üzeri
* (Opsiyonel) Çalışan bir **Vista.Core Backend API** servisi (`http://localhost:8080`)

### 2. Kurulum Adımları

```bash
# 1. Depoyu klonlayın
git clone https://github.com/Goekss/Vista.CoreX.git
cd Vista.CoreX

# 2. Bağımlılıkları yükleyin
npm install

# 3. Ortam değişkenlerini hazırlayın
cp .env.example .env

# 4. Geliştirme Sunucusunu Başlatma
npm run dev
```

Uygulama varsayılan olarak `http://localhost:5173` adresinde çalışacaktır.

### 3.1. Testler & Lint

* **Unit testler:** Vitest + Testing Library (jsdom) ile **41 test** (5 dosya; kritik alanlar: `axiosClient`, `errorHandler`, `usePermission`, `useAuth`, `ProtectedRoute`). 41/41 test geçiyor.
  * `npm test` — tek seferlik çalıştırma
  * `npm run test:watch` — izleme modu
  * `npm run test:coverage` — kapsam raporu (v8)
* `npm run lint` (ESLint) kalite kontrolü mevcuttur; güncel durumda lint hataları raporlanmaktadır ve henüz giderilmemiştir.

### 3. Production Derlemesi

```bash
npm run build
npm run preview
```

---

## 🛡️ Güvenlik ve Hata Yönetimi

* **Global Error Boundary:** [ErrorBoundary.jsx](src/components/shared/ErrorBoundary.jsx) bileşeni sayesinde render zamanı hatalarında uygulamanın beyaz ekranda kalması (*WSOD*) engellenir, kullanıcıya kurtarma butonları sunulur.
* **404 Sayfası:** Tanımsız veya yetkisiz rotalar için kullanıcı dostu [NotFound.jsx](src/pages/NotFound.jsx) sayfası devrededir.
* **OWASP Token Güvenliği:** Access token `localStorage` üzerinde depolanmaz; RAM'de tutulur ve HttpOnly cookie tabanlı silent refresh mekanizması işletilir.
* **Loglama:** API hataları ağırlıklı olarak yalnızca geliştirme modunda (`import.meta.env.DEV`) konsola basılır; token/kimlik bilgisi loglanmaz. *(Bazı sayfa seviyesindeki hata logları henüz DEV koşuluna alınmamıştır; bkz. `Berichte.jsx`.)*

---

# 🇬🇧 Vista.CoreX (Saas.CoreX) — Enterprise SaaS Platform for SMEs

> **🏢 Target Audience & Focus:** **Vista.CoreX is specifically designed for Small and Medium-sized Enterprises (SMEs / KMU).** It provides an agile, modern, and cost-effective all-in-one management platform without the complexity and overhead of bulky legacy ERP systems.

[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![SignalR](https://img.shields.io/badge/SignalR-Realtime-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-CoreX--Demo-success?logo=github)](https://goekss.github.io/CoreX-Demo/)
[![License](https://img.shields.io/badge/License-Proprietary-blue.svg)]()

---

## 🌐 Live Demo (GitHub Pages)

Experience the interactive frontend live demo directly at the following link:

👉 **[https://goekss.github.io/CoreX-Demo/](https://goekss.github.io/CoreX-Demo/)**

> ℹ️ **Demo Notice:** The live demo is hosted externally (separate repository); **this repository contains no mock configuration**. To test complete end-to-end features (2FA email delivery, real SignalR WebSockets, report generation, and file uploads), follow the local setup instructions below.

---

## 🎯 Purpose and Core Features (SME Focused)

Small and medium-sized enterprises need streamlined, automated operations. **Vista.CoreX** consolidates essential business workflows into a unified, responsive web interface:

* **Multi-Tenant Architecture:** Strict tenant isolation via `X-Mandant-Id` header and validated JWT claims.
* **Customer & Branch Management:** Client database, company branches (`Filiale`), and dedicated contacts (`Ansprechpartner`).
* **Project & Task Tracking:** Personnel assignment, status tracking, and project mapping. *(Milestones and budget fields are provided by the backend; not independently implemented in this frontend.)*
* **Support Ticket System:** Multi-tiered ticket ticketing, internal notes, and complete message histories.
* **Real-Time Communication (Chat):** Team and room chat powered by SignalR WebSockets with real-time online status tracking.
* **AI Assistant (ViKa):** Streaming RAG chat assistant over SignalR (`/hubs/vika`) with an action-approval panel (`/api/vikaadmin`).
* **Documents & Reporting (Berichte):** PDF and CSV export, secure file uploads/downloads, and document versioning.
* **Subscriptions & Billing:** SaaS plans (plan, status, price/period) and payment history. *(Usage limits/quotas are managed by the backend; the frontend does not display them independently.)*
* **Multi-Language Support (i18n):** Native support for German (DE), English (EN), French (FR), and Italian (IT).
* **Modern Design Engine:** Light and dark theme toggle with CSS custom properties, fully mobile responsive.

---

## 🔗 Backend Relationship (Vista.Core .NET Web API)

The frontend is architected to seamlessly pair with the **Vista.Core** (.NET 8/9 Web API) backend:

* **Authentication:** ASP.NET Core Identity + JWT (In-Memory Access Token) + HttpOnly Cookie (Refresh Token).
* **SignalR Hubs:** `ChatHub` (`/hubs/chat`), `BenachrichtigungHub` (`/hubs/benachrichtigung`) and the ViKa chat hub (`/hubs/vika`).
* **Multi-Tenancy:** The tenant ID (`X-Mandant-Id`) is dynamically resolved and forwarded to backend DbContext global query filters.
* **Standardized Error Handling:** RFC 7807 Problem Details and model validation errors are translated into localized `ApiError` instances.

### 🔌 Backend Mode

> ℹ️ **Note:** This repository ships **no built-in mock mode**. The `VITE_USE_MOCK` flag only appears in `.env.example` and is not read by application code; the app communicates exclusively with the Vista.Core Backend API (`VITE_API_BASE_URL` / `VITE_API_URL`, default `http://localhost:8080/api`).

---

## 🔐 Authentication & Security Flow (Auth Flow)

```text
[1. User Login]     ──> POST /api/auth/login { email, password }
       │
       ▼ (2FA Code Dispatched via Email)
[2. /verify Screen] ──> POST /api/auth/verify { email, code }
       │
       ▼ (Success)
[Access Token]      ──> Stored strictly In-Memory (RAM) to prevent XSS
[Refresh Token]     ──> HttpOnly, Secure Cookie managed by the browser
       │
       ▼
[Protected Routes]  ──> Header: Authorization: Bearer <token>
       │
       ▼ (Upon Token Expiry - 401 Unauthorized)
[Silent Refresh]    ──> POST /api/auth/refresh ──> Automatic Token Renewal
```

> 📄 Detailed sequence diagram and RBAC architecture: **[Doc/AuthFlow.md](Doc/AuthFlow.md)**

---

## 📁 Project Directory Structure (Modular Feature Architecture)

```text
src/
├── api/                   # REST API integration services (axiosClient, authApi, kundeApi, etc.)
├── components/            # Modular & reusable feature components
│   ├── benutzer/          # 👤 User management (BenutzerModal, BenutzerViewModal, LockedUsersPanel)
│   ├── chat/              # 💬 Real-time chat (ChatSidebar, ChatMessageItem, ChatInput, chatUtils)
│   ├── dashboard/         # 📊 Dashboard widgets (StatCard, ChartCard, RecentTickets, PriorityBreakdown)
│   ├── kunden/            # 🏢 Customer modules (KundeModal, AnsprechpartnerModal, KundeProjekteModal)
│   ├── layout/            # 📐 App shell (MainLayout, Sidebar, Header, ThemeSettingsPanel)
│   └── shared/            # 🧩 Global shared UI (ErrorBoundary, ProtectedRoute, DataTable, LoadingSpinner, VikaChat/)
├── hooks/                 # Custom React hooks (useAuth, useLanguage, usePermission, useSignalR, useVikaChat, useVikaAktionen)
├── pages/                 # Lean page controllers (Dashboard, Kunden, Benutzer, Chat, NotFound)
├── styles/                # Modular stylesheet definitions
├── theme.css              # Global CSS variables & design tokens
├── App.jsx                # Routing layout & RBAC (Role-Based Access Control)
└── main.jsx               # React bootstrap & ErrorBoundary wrapper
```

> 📄 Full architecture blueprint: **[Doc/FileStructure.md](Doc/FileStructure.md)**

---

## 🛠️ Setup and Installation

### 1. Prerequisites
* **Node.js**: v20.19.0 or v22.12.0+ (required by Vite 8)
* **npm**: v9.0.0 or higher
* (Optional) Running instance of **Vista.Core Backend API** (`http://localhost:8080`)

### 2. Quickstart Steps

```bash
# 1. Clone repository
git clone https://github.com/Goekss/Vista.CoreX.git
cd Vista.CoreX

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start local development server
npm run dev
```

Application will run locally at `http://localhost:5173`.

### 3.1. Tests & Lint

* **Unit tests:** Vitest + Testing Library (jsdom) with **41 tests** across 5 files (critical areas: `axiosClient`, `errorHandler`, `usePermission`, `useAuth`, `ProtectedRoute`). All 41 tests pass.
  * `npm test` — single run
  * `npm run test:watch` — watch mode
  * `npm run test:coverage` — coverage report (v8)
* `npm run lint` (ESLint) is available as a quality gate; the current state still reports lint errors that have not yet been resolved.

### 3. Production Build

```bash
npm run build
npm run preview
```

---

## 🛡️ Security & Reliability

* **Global Error Boundary:** [ErrorBoundary.jsx](src/components/shared/ErrorBoundary.jsx) traps uncaught render errors and prevents white screens of death (*WSOD*), providing instant reload and reset controls.
* **404 Route Protection:** Dedicated and stylized [NotFound.jsx](src/pages/NotFound.jsx) page handles wildcards and unauthorized navigations.
* **OWASP Token Hardening:** Access tokens are stored exclusively in-memory, mitigating XSS exfiltration risks in accordance with modern web standards.
* **Logging:** API errors are mostly only logged to the console in development mode (`import.meta.env.DEV`); tokens and credentials are not logged. *(Some page-level error logs are not yet DEV-gated; see `Berichte.jsx`.)*
