# Set up Google Health (Fitbit)

Use this when the person wants KRNL0's Health window connected to their watch: "connect my Fitbit", "set up health", or when `krnl health status` says it is not connected. Needs KRNL0 0.21 or newer.

KRNL0 reads the watch through **the person's own Google Cloud project**: a free project in their Google account holds the key, so their data goes from Google to their computer and nowhere else. Making that project takes about five minutes. You can do part of it for them, and walk them through the rest one step at a time.

## What you may and may not do

- **They sign in and they allow.** Every Google sign-in, every "Allow" on Google's consent screen, any terms Google shows, and the "Google hasn't verified this app" warning (Advanced → Go to KRNL0) are theirs to click. Never type their password or a verification code.
- **Never read or print the key.** The downloaded `client_secret_….json` holds a secret. Don't `cat`, open, copy or paste it; don't put its contents in a command. Hand KRNL0 the file path (`--client "<path>"`) or let it find the file (`--find`).
- **Setting up is not reading.** `health setup` and `health connect` don't need the person's OK to read health data. Reading it afterwards still does (see [health-and-coach.md](health-and-coach.md)).
- **Ask before you drive their browser.** If you have a browser tool and they want you to click through Google Cloud Console for them, say which page you're on and what you're about to press. Stop and hand over at every sign-in, payment or terms screen.

## Steps

### 0. Check where they are

```bash
krnl health status
```

If it is already connected, stop and say so. Before starting, ask them to open the Google Health (Fitbit) app on their phone once with the same Google account, so there is data to read.

### 1–2. Project and API: by `gcloud` if they have it

```bash
gcloud --version && gcloud config get-value account
```

If `gcloud` is installed and signed in, KRNL0 does both steps itself:

```bash
krnl health setup --gcloud     # makes a "KRNL0-Health" project and turns on the Google Health API
```

It prints the project id. If `gcloud` is missing or not signed in, don't install it unasked: do steps 1 and 2 in the browser below (or offer `gcloud auth login`, which they complete in their browser).

In the browser instead:
1. **Make the project** — https://console.cloud.google.com/projectcreate · name it `KRNL0 Health`, press Create.
2. **Turn on the API** — https://console.cloud.google.com/apis/library/health.googleapis.com · press Enable (pick the new project if asked).

### 3–5. Consent screen, scopes, key: in the browser (Google has no command for these)

Give them **one step at a time**, with its link, and wait for "done" before the next. If you know the project id, add `?project=<id>` to each link so the right project opens. `krnl health setup` prints the same steps.

3. **Name the app and publish it**
   - https://console.cloud.google.com/auth/branding · app name `KRNL0`, their email as support email, Save.
   - https://console.cloud.google.com/auth/audience · pick **External**, then **Publish app**, so it says **In production**. (In "Testing", Google signs them out every 7 days.)
4. **Allow the health data** — https://console.cloud.google.com/auth/scopes · Add or remove scopes, filter for "Google Health API", tick these four, Update, Save:
   ```
   https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly
   https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly
   https://www.googleapis.com/auth/googlehealth.sleep.readonly
   https://www.googleapis.com/auth/googlehealth.settings.readonly
   ```
   All four are read-only.
5. **Make the key** — https://console.cloud.google.com/auth/clients · Create client, **Desktop app**, Create, **Download JSON**. Leave the file in Downloads.

### 6. Hand the key to KRNL0 and connect

```bash
krnl health setup --find          # takes the newest client_secret_….json from Downloads
# or: krnl health setup --client "<path to the file>"
krnl health connect own           # opens Google's sign-in in their browser
```

Tell them what they'll see: Google's sign-in, then "Google hasn't verified this app". That is expected, because it is their own app: **Advanced → Go to KRNL0**, then Allow. These need the KRNL0 window open (exit 2 otherwise).

### 7. Check

```bash
krnl health status
```

Connected and a first sync done: say so in one line, and offer the Health window (`krnl health window`) or a first brief. The brief needs their OK to read health data first.

## When it goes wrong

| Message | What to do |
|---|---|
| gcloud: "would not make another project" | Their account is at Google's project limit: delete an old project, or do step 1 in the browser. |
| No `client_secret_….json` in Downloads | Step 5 wasn't finished, or the file was saved elsewhere: ask for the path, use `--client`. |
| Sign-in says "access blocked" / app not verified with no Advanced link | The app is still in Testing, or the scopes weren't saved: redo steps 3 and 4. |
| Connected but no data | They haven't opened the Google Health / Fitbit app on the phone with this account, or the watch hasn't synced yet. `krnl health sync` later. |

To undo: the person can disconnect in the Health window. If you run `krnl health disconnect`, KRNL0 only asks them to confirm in the window.
