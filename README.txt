IMAGE FOLDER (XOLARA website)
Photo/logo badalne ke liye bas same naam ki file replace karo.

img/logo.jpg          -> header aur footer ka gol logo (square image)
img/safora-logo.jpg   -> About section ka bada logo
img/classroom.jpg     -> hero card ki classroom photo
img/master.jpg        -> MASTER KI PHOTO yahan rakho (square, JPG) - sabko dikhegi
img/icons/favicon.png -> browser tab icon
img/icons/icon-192.png-> phone home-screen icon

ADMIN LOGIN (master photo / details edit sirf admin ke liye)
Login > "Admin / Teacher" > Admin.  Username: aihsan  (password aapko pata hai)
Password/username BADALNE ke liye: browser console mein yeh chalao
(USERNAME aur NEWPASSWORD ki jagah apna likho, username chhote akshar mein):
(async()=>{const t="xolara|USERNAME|NEWPASSWORD";const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));console.log([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""))})()
Jo lamba code aaye use index.html mein  const AH="...";  ki jagah paste karo.

NOTE: Yeh sirf browser-level lock hai. Admin ke edit usi device par save hote hain.
Sabko dikhane ke liye photo img/master.jpg mein rakho aur naam/details index.html (mName, mRole, mBio) mein likho.


==== ADMIN: POORI WEBSITE EDIT KARNA ====
Sirf 2 cheez chahiye: index.html + img folder. (content.js ki zarurat nahi.)
1) Login > "Admin / Teacher" > Admin se login karo. Neeche left me "🛠 Edit Site" button aayega.
2) Panel me "Edit mode" ON karo: text par click karke likho; image/card/section par click karke neeche ke bar se
   order, copy, hide, delete, link, photo, colors, font size badlo.
   Panel me colors/fonts/logo, naya section, phone number, Find & Replace, title bhi hai.
   Galti se top bar/header/footer hat jaye to "Original hissa wapas lao" use karo.
3) Auto-save usi device ke browser me hota hai (draft).
4) SABKO DIKHANE KE LIYE: panel > "Download index.html" -> ye nayi index.html hosting par upload karo (img folder wahi).
   (Purani content.js se aaye edits: panel > "Import index.html / content.js" se le aao, phir Download index.html.)
NOTE: Yeh browser-level lock hai (server nahi hai). Photos chhoti rakho taaki index.html halki rahe.
