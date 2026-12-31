# Raffle Rumble
creator: natdionisio

Tumatakbo sa GitHub Pages. Naka-encrypt ang account at mga picture, at password lang ang makakabukas.

## 1. Gawin ang dalawang login
```
npm run account
npm run guest
```
Ang una ay sa iyo, ang ikalawa ay para sa mga kaibigan. Magkaibang password ang gamitin.

## 2. Subukan sa laptop
```
npm run dev
```
Buksan ang http://localhost:5500. Ctrl+C para itigil.

## 3. I-live
Gumawa ng bakanteng **public** na repo na `rafflemadebynatnat`, tapos:
```
git init -b main
git add .
git commit -m "Raffle Rumble"
git remote add origin https://github.com/naathaniel/rafflemadebynatnat.git
git push -u origin main
```
Sa repo: **Settings > Pages > Deploy from a branch > main > / (root) > Save**.

## Account
- Login para sa mga kaibigan: `npm run guest`. Walang laman, walang save, at laging random ang panalo.
- Palit ng password o dagdag na user: `npm run account`, tapos i-push ang `account` folder.
- Babalik sa laman ng `private/preset.json` ang account kapag ginawa ulit ito.
- Sa browser naka-save ang mga binago sa laro. Para lumabas sa ibang device: gear icon > **I-download ang account file**, ipalit sa `account` folder, at i-push.
