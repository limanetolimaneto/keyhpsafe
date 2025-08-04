# KEYHPSafe

_A local-first safety tool designed with and for the Hanover Park community._

![MIT License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/frontend-React-blue)
![Laravel](https://img.shields.io/badge/backend-Laravel-red)
![MySQL](https://img.shields.io/badge/database-MySQL-yellow)

---

## 🧭 Overview

**KEYHPSafe** is a digital system built to support grassroots public safety efforts in under-resourced communities, starting with **Hanover Park** in Cape Town, South Africa.  
It provides residents and volunteers with simple tools to document, visualize, and respond to safety-related events in an organized and non-intrusive way.

---

## 🌱 Background

This project was born out of real-world fieldwork conducted in Hanover Park — an area often underserved by public infrastructure.  
Many of its features reflect direct community input and everyday safety challenges faced by local residents. In addition to local insights, the system also incorporates practices derived from research into public safety models used in other countries, aiming for both **localized relevance** and **global adaptability**.

---

## 🔤 About the Name

The name **KEYHPSafe** is a play on the phrase **"Keep Safe"**, symbolizing the system's purpose of protection and care.

The name also honors the original founders of the volunteer project in Hanover Park: **Kashyfa** and **Yassin**.  
Later, **Emma** joined the group and contributed by analyzing the collected data, which eventually shaped the development of the system.

- **K** – *Kashyfa*  
- **E** – *Emma*  
- **Y** – *Yassin*  
- **HP** – *Hanover Park*
- **SA** – *South Africa*

---

## ⚙️ Features

- 📝 **Incident Registration**  
  Log events that required public service or affected the community’s safety. Includes fields like date, location, type, and people involved.

- 🕵️ **Pre-Incident Submission**  
  Allow volunteers with limited access to submit drafts of events. Helps avoid bias or emotionally charged descriptions.

- 📊 **Interactive Dashboard**  
  A toggleable public dashboard showing incident data and stats. Can be enabled/disabled by administrators.

- 🧾 **Community Feedback**  
  Public users can submit notifications on existing reports (e.g., discrepancies or additional info), pending admin review.

- 📄 **PDF Report Export**  
  Export lists of incidents filtered by date into `.pdf` format for offline sharing or archiving.

---

## 🔐 Security & Privacy

- All data is stored locally — **no cloud or external servers** involved.
- Multi-role access control with profiles: volunteers, operators, coordinators, administrators.
- Public data sharing is **optional** and anonymized when necessary.
- No personally identifying information is ever exposed publicly.

---

## 🧰 Technology Stack

### 🖥️ Frontend
- [React.js ^19.0.0](https://react.dev)
- React Router DOM ^7.4.1
- React Leaflet ^5.0.0 (maps)
- Swiper ^11.2.6 (UI slider)
- Axios ^1.8.4

### ⚙️ Backend (API & Authentication)
- PHP ^8.0.2
- Laravel ^9.19
- Laravel Sanctum ^3.0 (auth)
- barryvdh/laravel-dompdf ^3.1 (PDF generation)
- intervention/image ^3.11

### 🗄️ Database & Server
- MySQL
- Apache HTTP Server

---

## 📥 Installation

### 🔧 Backend (Laravel API)

1. Clone the repository and go to the backend folder:
   ```bash
   git clone https://gitlab.com/your-repo/keyhpsafe.git
   cd backend
   ```

2. Install PHP dependencies:
   ```bash
   composer install
   ```

3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. Configure your database connection in `.env`.

5. Run migrations:
   ```bash
   php artisan migrate
   ```

6. Serve the app:
   ```bash
   php artisan serve
   ```

---

### 💻 Frontend (React App)

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install Node.js dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your backend API URL:
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

---

## 🖼️ Screenshots

_Add here screenshots or GIFs of your dashboard, incident registration form, etc._  
(You can use tools like [Screenity](https://chrome.google.com/webstore/detail/screenity-screen-recorder/...) or [Peek](https://github.com/phw/peek) to record.)

---

## 🙌 Acknowledgments

Special thanks to the residents and volunteers of **Hanover Park**, who inspired the creation of this system and contributed to its design through conversations, observations, and field testing.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE), allowing free use, modification, and distribution with proper attribution.

---

## 🔗 Useful Links

- [React Documentation](https://react.dev/)
- [Laravel Documentation](https://laravel.com/docs)
- [MIT License](https://opensource.org/licenses/MIT)















