# XOLARA – Smart Coaching & Education Portal

Static website (HTML, CSS, vanilla JS). Open `index.html` to run locally.

- `index.html`, `style.css`, `script.js` – the website
- `img/` – your own static images

Before publishing: open `config.js` and change `ADMIN_PASSWORD` and `WHATSAPP_NUMBER`.

- `attendance.html`, `attendance.js` – Attendance portal (admin login, daily Yes/No, percentage, parent reports). Report messages and optional `SMS_API_URL` are in `config.js`.

Note: this is a frontend-only demo. Data (applications, logins, homework) is stored in each visitor's own browser (localStorage), and any password in `script.js` can be read by anyone.
