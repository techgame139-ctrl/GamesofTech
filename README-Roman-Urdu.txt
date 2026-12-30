# Games of Tech — Netlify version

## Kya change hua?
- Tumhari original `index.html` file ko overwrite nahi kiya gaya.
- Website ka green design, login screen aur categories rakhi gayi hain.
- Admin credentials ab HTML/JavaScript mein nahi hain; Netlify environment variables mein rahenge.
- ZIP games Netlify Blobs ke site-wide store mein save hoti hain, is liye normal redeploy ke baad bhi rehti hain.
- Upload chunked hai: browser file ko 3 MB parts mein bhejta hai, taake ek hi bohat bari request na bhejni pade.

## Zaroori setup (ek dafa)
1. Is ZIP ko extract karo.
2. Netlify mein apni existing site ka dashboard kholo.
3. Site ke liye GitHub repository connect karna easiest hai. Is folder ko GitHub repo mein upload karo, phir Netlify mein **Add new project / Import an existing project** se us repo ko select karo.
4. Build settings:
   - Base directory: blank
   - Build command: blank
   - Publish directory: `public`
   - Functions directory: `netlify/functions` (netlify.toml mein already set hai)
5. Netlify site dashboard mein **Project configuration → Environment variables** kholo aur ye 3 variables add karo:
   - `ADMIN_USERNAME` = `TECHGAME`
   - `ADMIN_PASSWORD` = `1122334455`
   - `ADMIN_TOKEN_SECRET` = apna lamba random secret (kam az kam 32 random characters; kisi ko share na karo)
6. Save karne ke baad site ko **redeploy** karo taake functions environment variables read kar saken.

## Use
- Website kholo, normal login ya Admin Login use karo.
- Admin Login ke baad category kholo, phir Add Game.
- ZIP select karo, game ka naam likho. Upload complete hone ka message aayega.
- Browser refresh / website dobara open karne par game online list se load hogi.
- Admin Delete Game se online storage se bhi delete hogi.

## Important
- Normal login aur Google button demo hain. Google button real Google authentication nahi karta.
- Admin login server-side verify hota hai. Password ko HTML mein add mat karna.
- Netlify Blobs ka data site-wide store mein hota hai; normal site redeploy se delete nahi hota.
- ZIP uploads/downloads ke liye Netlify Functions aur Blobs ki current plan limits apply hoti hain. Agar bohat bari game ya high traffic ho to storage/bandwidth plan limits check karna.
- Ye project existing website ko replace karne se pehle test/deploy preview mein check karo. Purani `index.html` ka backup apne paas rakho.
