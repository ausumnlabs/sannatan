# Sanatan Volunteer — sanatanvolunteers.org

Static website (plain HTML, CSS and JavaScript). No build step, no npm.

```
index.html    page content
styles.css    design, layout, animations
main.js       language switcher, menu, scroll effects, embers, mandala, card tilt
favicon.svg   site icon
```

## Run on your laptop

```bash
cd ~/Downloads/Personal/sanatan-volunteers
python3 -m http.server 8000
```

Open http://localhost:8000

## Languages

Hindi is the page language. The language menu in the top bar uses Google Translate (28 Indian languages + English): it saves the choice in a `googtrans` cookie and reloads the page. Choosing हिन्दी clears it. The Google Form inside the page is not translated, so its questions are written in Hindi and English.

## Change the Google Form

The form link is in `index.html` in 2 places:

1. `<iframe id="form" src="...viewform?embedded=true">` — keep `?embedded=true` at the end.
2. The "open in new tab" link under the form (`https://forms.gle/...`).

## Upload to GitHub

Create an empty repo on github.com (no README), then:

```bash
cd ~/Downloads/Personal/sanatan-volunteers
git init
git add .
git commit -m "Sanatan Volunteer website"
git branch -M main
git remote add origin https://github.com/<your-username>/sanatan-volunteers.git
git push -u origin main
```

## Deploy on Vercel

1. vercel.com → **Add New → Project** → import the GitHub repo.
2. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
3. Click **Deploy**.
4. Project → **Settings → Domains** → add `sanatanvolunteers.org` and `www.sanatanvolunteers.org`.
5. Vercel shows the DNS records (A record / CNAME). Add exactly those at the place you bought the domain. HTTPS turns on automatically once DNS updates.

Every `git push` to `main` redeploys the site.
