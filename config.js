/* XOLARA – config.js | Settings shared by the website and the attendance portal */

const ADMIN_PASSWORD = "99058";          // DEMO ONLY – visible to anyone via View Source
const WHATSAPP_NUMBER = "919905847357";  // country code + number, no + or spaces

/* ----- Attendance reports to parents -----
   A website alone cannot send SMS by itself. By default, the "Send" button opens the
   phone's SMS app (or WhatsApp) with the message ready; you just press Send.
   For fully automatic SMS, put your SMS gateway / backend URL below. The page then
   POSTs JSON {"to":"+91XXXXXXXXXX","message":"..."} to it for every student.            */
const SMS_API_URL = "";
const COUNTRY_CODE = "91";

/* Message templates. Placeholders: {parent} {name} {cls} {date} {pct} */
const REPORT_PRESENT = "XOLARA Coaching: Namaste {parent}, aapka bachha {name} (Class {cls}) aaj {date} ko coaching AAYA (Present). Ab tak ki attendance: {pct}%.";
const REPORT_ABSENT  = "XOLARA Coaching: Namaste {parent}, aapka bachha {name} (Class {cls}) aaj {date} ko coaching NAHI AAYA (Absent). Ab tak ki attendance: {pct}%.";

/* ----- Fee payments -----
   A student sees homework only for the days the fee is paid. UPI_ID is optional: when set,
   the student's "Pay Fee" window shows a UPI payment button (opens GPay / PhonePe / Paytm). */
const UPI_ID = "";            // example: "xolara@upi"  (leave empty to hide the button)
const UPI_NAME = "XOLARA";
const FEE_WARN_DAYS = 5;      // "Expiring" status when this many days (or fewer) are left
