# WRK

*let's put in WRK.*

A personal training app built for one goal: a lean, athletic, Bruce Lee–style physique.
It runs as a home-screen web app on iPhone. You don't need the App Store or Xcode, it never expires, and it works offline at the gym.

## What's inside
- **Train**: a program that adapts to 3, 4, 5 or 6 days a week (change it in Settings). Each day mixes strength lifts, aesthetic work (shoulders, V-taper, arms), core and calisthenics, plus a conditioning finisher.
- **Smart progression**: it tells you the weight to use. When you hit the top of the rep range on every set, it tells you to go up.
- **Workout logger**: sets, reps and weight, a rest timer with a beep, form tips, exercise swaps, custom exercises, and PR detection.
- **Cardio**: runs, jump rope, HIIT, bag work, shadowboxing and more.
- **Progress**: weekly goal streak, a 16-week consistency map, strength charts (estimated 1RM), weekly volume and PRs.
- **Body**: weight and waist trends, lean targets, and progress photos with before/after compare. Photos never leave your phone.
- **Skills**: calisthenics ladders (pull-up → muscle-up, dragon flag, L-sit, handstand, front lever and more).

All data stays on your phone. Use **Settings → Export backup** now and then.

## Put it on your iPhone (GitHub Pages, free)
1. On github.com, create a new **public** repository named `wrk`.
2. Click **uploading an existing file** and drag in everything in this folder (`index.html`, `app.js`, `data.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, and the `icons` folder).
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. After about a minute your app is live at `https://<your-username>.github.io/wrk/`.
5. On your iPhone, open that link in **Safari**. Tap **Share**, then **Add to Home Screen**.

## Updating the app
After changing any file, bump `VERSION` in `sw.js` (e.g. `wrk-v2`) so phones pick up the new version, then upload the changed files again.
