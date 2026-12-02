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


==== ADMIN: POORI WEBSITE EDIT KARNA (NAYA) ====
1) Login > "Admin / Teacher" > Admin se login karo. Neeche left me "🛠 Edit Site" button aayega.
2) Panel me "Edit mode" ON karo:
   - Kisi bhi text par click karke seedha likho (heading, paragraph, button, menu, footer, FAQ, login page sab).
   - Image / card / section par click karo -> neeche bar: Parent, Pehle/Baad me (order badlo), Copy, Hide, Delete,
     Link badlo, Photo badlo, Button text, Form placeholder/dropdown, B/I/U, A-/A+, align, text/background color.
3) Panel me: brand colors, heading/body font, logo, naya section jodna, phone number (poori site me),
   Find & Replace, page title/description.
4) Auto-save usi device ke browser me hota hai (draft).
5) SABKO DIKHANE KE LIYE: panel > "Download content.js" -> is file ko index.html wale folder me purani content.js ki jagah
   rakho aur hosting par upload karo. Dusra device/log tabhi naya design dekhenge.
   (content.js hata do = original design wapas.)  "Draft hatao" = is device ka draft delete.
NOTE: Yeh bhi browser-level lock hai (server nahi hai). Photos chhoti rakho taaki content.js halki rahe.
