# American Flyers

An indoor cycling app that runs in your browser. Connect a Wahoo smart trainer over Bluetooth and ride a 3D bike through an endless, winding valley. The trainer's resistance follows the hills.

## Documentation

The full documentation library is in [`docs/`](docs/README.md). Start with the [user guide](docs/user-guide/getting-started.md) if you ride, the [admin guide](docs/admin-guide/admin-dashboard.md) if you run the site and its database, or the [developer guide](docs/developer-guide/architecture.md) if you work on the code.

## Features

- **Bluetooth trainer connection.** Uses the standard FTMS (Fitness Machine) profile, so it works with Wahoo KICKR, KICKR CORE and KICKR SNAP on current firmware, as well as most other smart trainers. Trainers that only expose a Cycling Power service still work in read-only mode.
- **Remembered devices.** The trainer and heart-rate strap are in the ☰ Menu, remembered on each browser, and reconnect by themselves (Chrome with `getDevices`) or with one tap. A dropped connection is retried without ending the ride.
- **Resistance follows the road.** The current grade is sent to the trainer once a second, scaled by a *trainer difficulty* setting (default 50%).
- **Wind and echelons.** Each stage has a wind that the weather scales; headwinds slow you, tailwinds help, your trainer feels the headwind, and in a crosswind the best shelter is diagonal, so the pro teams ride echelons. A wind chip shows the direction and speed.
- **Group rides and races** (☰ Menu → 🗓 Events): a race every evening and a group ride at midday, plus one-off events, with a synchronised start, a lobby, shared computer-ridden fields and results alongside other riders.
- **Race commentator:** voice lines call the race and how you are doing; switch off in Settings.
- **AI coach and rivals with faces and voices:** the coach and four rivals have portraits (with an emoji fallback), and their fixed lines are recorded clips (`public/audio/voices/`); AI-written lines still use the browser's speech. Hub stage cards carry banner pictures (`public/images/stages/`).
- **Mini-map and climb preview.** A route map with you, riders, teams, ghost and race markers, and a card for the next climb when it is within 2 km.
- **The hub.** Before you ride you land on a hub: your name, level, XP and credits; a big **Ride** button for what you've chosen (plus **Free ride** and your plan's next session); and Route, Training, Plan, Achievements, Garage, Stats and Events sections. Sign-in leads to it, signed-in riders open on it, and ☰ Menu → 🏠 Hub (or *Back to the hub* on the finish card) returns to it. See `docs/user-guide/the-hub.md`.
- **Stages** (🏁 button):
  - *Heartland Rollers*: endless farmland, free ride.
  - *Route 66 Flats*: 25 km time trial.
  - *Alpe d'Huez*: 14 km at 8% from Le Bourg-d'Oisans along its real road, with real per-kilometre gradients (swi-cycling.com) and all 21 numbered hairpins.
  - *Stelvio Pass*: 24.5 km at 7.5% from Prato allo Stelvio to 2758 m up its real road through 48 numbered hairpins. Length and gain match published figures.
  - *Hell of the West*: a three-stage tour: Stage 1 *Morgul-Bismark* (two laps of the real Superior circuit, up The Wall), Stage 2 *Tour of the Moon* (Rim Rock Drive through Colorado National Monument, red rock scenery) and Stage 3 *Echo Lake*, 20.8 km from Idaho Springs up Chicago Creek to the sprint at Echo Lake (3,235 m).
  - *American climbs*: *Mount Washington Auto Road* (12.2 km at 11.6% to 6,288 ft, pitches to 22%, often in cloud), *Mount Blue Sky* (23.3 km from Echo Lake Lodge to 14,130 ft, the highest paved road in North America), *Mount Diablo* (18 km from Danville to the summit tower, over golden grass) and *Flagstaff Mountain* (7.4 km at 8% above Boulder, with the Flatirons beside the road).
  - *Road stages*: the *Richmond Worlds Circuit* (2015 UCI Worlds, 2 laps over the cobbles of Libby Hill and 23rd Street), the *Central Park Loop* (3 laps of Park Drive under the Manhattan skyline), the *Harrogate Worlds Circuit* (2019 UCI Worlds, 2 laps between dry-stone walls) and the *Pacific Coast Highway* (39 km of Highway 1 through Big Sur, over Bixby Creek Bridge). Real roads and real elevation, with a British crowd in Yorkshire. Real roads (OpenStreetMap, SRTM); length and gain match published figures.
  - *Kestrel Vale*, a fictional limestone valley and the first home world: one closed 15.4 km loop (village, lake, a 4.3 km climb with five hairpins, a rock cutting and tunnel at Raven Gap, pine woods; dry-stone field walls, a stone viaduct, a lakeside jetty and a bunting-hung village built in code) ridden as five routes (one hub card, a chip each): *Free Ride* (endless), *Vale Loop* (1 lap), *Grand Vale* (3 laps), *Raven Scar* (4.8 km: the climb alone) and *Lakeside Sprint* (5.7 km, flat, across the lap line). The routes that cover the climb share one Raven Scar KOM board.
  - *Mont Ventoux* (21.4 km at 7.5% from Bédoin), *Col du Tourmalet* (19 km at 7.4% from Luz-Saint-Sauveur) and *Monte Zoncolan* (10.1 km at 11.9% from Ovaro). Real roads (OpenStreetMap, SRTM); length and gain match published figures.

  - *Your routes*: upload a `.gpx` file (from Strava, Komoot, RideWithGPS, Garmin…) in the stage picker to practise it. The road follows its bends and its smoothed elevation profile (gradients capped at 25 %), with scenery scaled to the route: farmland for flat routes, forests, rock and snow at their real altitudes for mountain ones. Routes are saved in the browser.

  Stages with a finish line count down the distance, show the next hairpin, and end at a checkered line under the arch with your time, average power and speed.
- **3D world (Three.js).** A winding road through low-poly hills, forests, fields and distant mountains, with sunlight, shadows, height haze, scattering sky and drifting clouds, a colour grade that follows the light and weather, and a Graphics setting (Auto, Low to Ultra) that suits each device. The terrain is generated on the fly as you ride, so the road never ends.
- **Home page hero.** Four looping Higgsfield clips (the pit bull chase, the glance back, a hairpin climb and the rider) crossfade every 10 seconds; `?hero=dog`, `look`, `climb` or `rider` pins one.
- **3D rider.** A rigged rider model (generated with Higgsfield) posed on the bike every frame: legs follow the pedals at your real cadence, hands on the hoods, head up. The wheels turn at your virtual speed.
- **Roadside landmarks:** a start/finish arch, red barn, farmhouse, windmill, retro diner and water tower, generated with Higgsfield (image → 3D) and placed along the route. Summit buildings and village landmarks (the Stelvio hotels, the Echo Lake lodge, the village church and more) are modelled the same way. See `public/models/README.md` to add or swap models.
- **Three camera views:** chase, side-on and the rider's own view. Switch with the 🎥 button or the **C** key.
- **Realistic speed.** Your watts become speed through a physics model with gravity, rolling resistance, air drag and momentum, using your weight.
- **Data blocks** (✎ next to the numbers): choose which of 24 fields to show (power, 1 s power, W/kg, average, normalized and max power, workout target, interval and workout time left, cadence, speed, heart rate, distance, km to go, time, grade, climbing, elevation, energy, TSS) and their order. The first one is shown large. Saved in the browser.
- **Workouts** (🏋 button): ride structured workouts in ERG mode, where the trainer holds the target power. Built-ins include Endurance, Sweet Spot, VO2 max, Over-Unders and a Ramp FTP test that estimates your FTP. Upload Zwift `.zwo`, `.erg` or `.mrc` files. While riding: pause, skip, ±5 % intensity, a workout graph with your power trace, and a summary (avg/normalized power, TSS, kJ) at the end.
- **Workout creator**: build workouts from steady, ramp, interval and free-ride blocks with a live preview, TSS estimate and watts at your FTP; save them to your library or export as `.zwo`.
- **Heart-rate strap** support (optional), and an optional **separate power meter** (crank or pedals): its watts drive the ride while the trainer provides the resistance, with a power match in ERG workouts.
- **Trainer control is watched:** if another app takes over your trainer you are told, and control is taken back when it is free.
- **Rides don't get lost:** the ride keeps real time in a hidden tab, the screen stays awake, and after a crash or a closed tab you can pick the ride back up.
- **Demo ride** mode for trying it without a trainer: set power with a slider or the ↑/↓ keys.
- Metric and imperial units. Settings are saved in the browser (and in your account when signed in).
- **Accounts** (person-icon button): sign in with Google, or create a free account with your email (rider name, email, password, weight and optional FTP; never a phone number or address), with password reset by email (and an optional 6-digit email verification step, off for now). Your settings, workouts and routes sync to your account, and every ride over a minute is saved (when you finish a stage or workout, press Reset, or every 5 minutes on long rides).
- **Profile:**
  - *Stats*: totals, personal bests (5 s, 1, 5 and 20 min power), distance per week, FTP progress, and time in heart-rate and power zones across all rides.
  - *Achievements*: badges for finishing the stages, distance and climbing milestones, streaks, power targets, ramp tests and FTP gains.
  - *Rides*: every saved ride with power and heart-rate graphs, zones, best efforts, `.tcx` and `.fit` export (for Strava, TrainingPeaks, Garmin Connect) and delete.
- **Heart-rate and power zones** after every ride, based on your max HR (5 zones) and FTP (6 zones), both set in ⚙ Settings.
- **FTP history**: every change (by hand, from a ramp test, or at sign-up) is recorded and charted.
- **Feedback** (💬 button): riders send ideas and bug reports and see the status and any reply.
- **Riding together** (Riders button): signed-in riders on the same stage see each other on the road, with name tags, a *Riding now* list with gaps, and *Ride with* to join someone. Switch it off in Settings.
- **Ride-ons** (👍 🔥 💪 👋): send a quick emoji to a rider from Riders, or press **R** for a 👍 to the rider ahead. It floats over their head on the road. No free-text chat.
- **My kit** (☰ Menu → 🎨): choose your jersey, second colour and bike frame, or a preset. Your rider wears it and other riders see it.
- **Garage & store** (☰ Menu → 🚲): earn credits and levels from your saved rides (1 credit per km, 1 per 10 m climbed), then buy better bikes, wheels, tyres, helmets and jersey designs. Each shows its real effect in watts or seconds. Climb 8,848 m in total to unlock the glowing **Tron bike**. Weekly challenges pay extra credits, and a **📤 Share** card turns a ride into a picture.
- **Racing and the Hell of the West tour** (choose **Race** beside the hub's Ride button; ☰ Menu → 🏆): race 12 pro teams over a stage, with a 3-2-1 start, attacks, breakaways, chases and a sprint, a live race panel and results tables. The tour races its three stages in order with general, points and mountains classifications (yellow, green and polka-dot jerseys).
- **Pro teams**: five computer-ridden teams with comedic near-miss names ride along two by two at 2.0–4.2 W/kg, in their own kit, when you choose **With pro teams** (the default ride mode is **Solo**; switch any time in ☰ Menu). Join one from Riders and sit in.
- **Drafting**: ride close behind someone and you save up to about a third of your air drag (and a smart trainer gets lighter). A slipstream gauge shows the gap to the wheel ahead and the watts you're saving.
- **Steering**: **←** / **→** (or on-screen ◀ ▶ on touch screens) move you across the road; auto-steer eases you onto the wheel ahead. The draft is lateral, so you need to be on their line.
- **AI coach and AI rivals** (opt-in, ⚙ Settings): Coach Marty plans your ride, gives a few reactive tips and writes a debrief with a suggested next session; ☰ Menu → 🤺 Rivals has four original rivals (a showboat sprinter, a cold climber, a crafty veteran, a data-obsessed time triallist) who ride at your pace, talk, and remember your rides. Powered by Claude through one Vercel function (`api/ai.ts`); built-in tips and lines when the AI is off or busy. The hub's **🧭 Climb guide** (real-road stages) adds short web-sourced answers with source links, through Perplexity Sonar on the Vercel AI Gateway. See `docs/developer-guide/ai.md`.
- **Time of day and weather** (☰ Menu → 🌤): dawn, day, dusk and night (moon, stars, a front light) and clear, cloudy or rain (streaks, wet glossy road, mist, rain sound), or Auto: stages start at their own time and weather, the light moves on as you ride, and the weather changes now and then.
- **Leaderboards and ghosts** (☰ Menu → 🏆): fastest whole-stage rides this week and all time, and see-through ghosts of your best ride or anyone's on the board.
- **KOM segments**: the big climbs on each stage are timed. A panel shows the leaderboard as a climb approaches and your live gap to your best and last attempts on it, with a result banner at the top.
- **Training plans** (📅 in Workouts): Get Started, FTP Builder, Hell of the West and American Climbs, with sessions that tick off as you ride.
- **Sound**: wind, a soft tyre-and-road hum, freewheel, the odd bird from the roadside, crowds on the hairpins, interval beeps and a finish fanfare (☰ Menu or **M**).
- **Music** (☰ Menu, **N**, or the finish card): the American Flyers theme tune at home and in the hub, and a riding score that follows your speed and the road; made in the browser with no files to download.
- **Virtual shifting** (Settings): 24 virtual gears with on-screen −/+ buttons and keys; harder gears push back harder.
- **First-ride setup**, **install as an app** (⬇ Install app, or Add to Home Screen), full screen (**F**), and bigger numbers on TVs.
- **Tidy top bar**: Stage, Workouts, Riders, Connect trainer and your account stay in view; everything else is in the **☰ Menu**. The data blocks can sit across the top or in a column on the left or right (✎ → Position).
- **Admin dashboard** (☰ Menu → 🛠, admins only): registered and active riders, rides, hours, distance, signups and rides per day, top stages and workouts, the rider list with ban/unban, and the feedback inbox (status, replies, delete). Admin access is checked in the database.

## Built with

- **TypeScript** (strict) for all app code in `src/`, with **HTML** (`index.html`) and plain **CSS** (`src/style.css`).
- **SQL** (PostgreSQL and PL/pgSQL) for the database: `db/schema.sql`.
- **Three.js** for the 3D world, **Web Bluetooth** for the trainer and heart-rate strap, **Web Audio** for sound, and a small **JavaScript** service worker (`public/sw.js`) to make it installable.
- **Vite** to build, **Vercel** to host, **Neon** (Postgres, Neon Auth and the Data API) for accounts and data, and **Sentry** for error reporting. One small Vercel function (`api/ai.ts`) for the optional AI features; otherwise no server code of our own.

See [Architecture](docs/developer-guide/architecture.md#languages-and-technologies) for the full list.

**Map data.** The mountain stages and the Hell of the West follow real roads: road lines © OpenStreetMap contributors ([ODbL](https://www.openstreetmap.org/copyright)), routed with [BRouter](https://brouter.de); elevation: SRTM (NASA, public domain). They are baked in advance by `scripts/bake-routes.mjs` (see [Stages and GPX](docs/developer-guide/stages-and-gpx.md#real-roads)).

## Browser support

The trainer connection uses [Web Bluetooth](https://developer.mozilla.org/docs/Web/API/Web_Bluetooth_API):

| Platform | Works? |
| --- | --- |
| Chrome or Edge on Windows, macOS, ChromeOS, Android | ✅ |
| iPhone / iPad | Use the free **Bluefy** browser (Safari doesn't support Web Bluetooth) |
| Firefox, Safari | ❌ (demo ride still works) |

Web Bluetooth only works on `https://` pages or `http://localhost`.

> Close the Wahoo app or Zwift before connecting. A trainer can usually only take control commands from one app at a time.

## Run it locally

```bash
npm install
npm run dev
```

Open the URL it prints (http://localhost:5173) in Chrome. Click **Connect trainer**, pick your KICKR from the list, and start pedalling.

To pick a stage or start partway along it, add `?stage=` and `?start=` (km), e.g. http://localhost:5173/?stage=alpe-dhuez&start=6 drops you halfway up the Alpe.

## Tests

```bash
npm run lint      # ESLint
npm test          # unit tests (Vitest): physics, drafting, stages, workouts, GPX, race engine, tour...
npm run test:e2e  # builds, then a headless-browser smoke test (Playwright)
```

GitHub Actions (`.github/workflows/ci.yml`) runs the build, the unit tests and the smoke test on every pull request and push to `main`. See `docs/developer-guide/testing.md`.

## Deploy

Vercel (project `americanflyers`) builds and deploys `main` on every push.

## Backend (Neon)

Accounts and data live in Neon (project `americanflyers`, eu-west-2):

- **Neon Auth** handles sign-in with Google, and with email and password (sign-up on, verification off, password reset by email). Add each site URL under *Auth → Trusted domains*.
- The **Data API** lets the browser read and write the tables directly; row-level security limits each rider to their own rows, and admin functions check `public.is_admin()`.
- Riders can download their data and delete their account from the profile (**Privacy & data** tab); `delete_my_account()` removes their rows and their Neon Auth user. A Privacy page is in ☰ Menu.
- Leaderboards ignore implausible, demo and sped-up rides (`stage_limits`, `ride_is_plausible()`).
- KOM boards ignore implausible, demo and sped-up efforts too (`segment_limits`, `segment_effort_is_plausible()`).
- The schema is in `db/schema.sql`. Admins are listed in `public.admins` (by email).
- The endpoints default to the production project; override with `VITE_NEON_AUTH_URL` and `VITE_NEON_DATA_API_URL`.

## Project layout

```
src/
  ble/trainer.ts     FTMS + Cycling Power connection, packet parsing, grade control
  ble/heartRate.ts   Heart-rate strap
  physics.ts         Power → speed model
  stats.ts           Ride statistics (averages, normalized power, TSS, best efforts, zones)
  zones.ts           Heart-rate and power zones, zone breakdown bars
  cloud/             Neon client, sign-in, sync, ride recorder + .tcx export, achievements,
                     charts, and the profile / feedback / admin UI
  hud.ts             Data blocks and the data-block chooser
  workouts/          Workout model, built-ins, .zwo/.erg/.mrc import + .zwo export,
                     library (browser storage), player, graph, library + creator UI
  stages.ts          Stage list, types and loader; stageDefs/ holds each stage's profile, bends,
                     scenery, landmarks, signs (loaded on demand); stageCatalogue.ts is generated
  routes/            GPX parsing, route → stage conversion, saved routes; real/ holds the baked
                     real roads of the built-in stages (scripts/bake-routes.mjs)
  course.ts          The current stage's road: elevation, grade, heading, centreline
  world/world.ts     Three.js renderer, lighting, cameras; places the rider each frame
  world/terrain.ts   Hills and forests built in tiles around the rider
  world/road.ts      Road surface, marker posts and distance signs
  world/rider.ts     3D bike and rider with pedalling animation
  world/sky.ts       Sky dome (scattering, sun, clouds, stars, moon), hazed distant mountains
  world/fog.ts       Height fog and cloud shadows shared by every material
  world/quality.ts   Graphics tiers, Auto's device pick (adapt.ts: the frame-time controller)
  world/graphics.ts  Applies a tier; draws the frame (post.ts: lazy bloom, grade, AO, AA)
  world/atmosphere.ts  Time of day and weather: sky, sun, fog, exposure, headlight, wet road
  world/rain.ts      Rain streaks that follow the camera
  steering.ts        Lane steering and auto-steer
  world/wind.ts      Wind per stage and weather: headwind, crosswind, echelon shift
  miniMap.ts         Route mini-map; climb.ts and climbUi.ts: climb preview card
  world/noise.ts     Deterministic noise helpers
  profile.ts         Elevation profile strip
  settings.ts        Saved settings
  hub/               The hub (the screen before you ride): header, sections, cache and logic
  home.ts            The home page: sign in (Google or email) to reach the hub; an account is required to ride
  main.ts            App loop, HUD, controls
```
