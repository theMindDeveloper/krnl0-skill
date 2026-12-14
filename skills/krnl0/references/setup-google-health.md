# Set up Google Health (Fitbit)

Use this when the person wants KRNL0's Health window connected to their watch: "connect my Fitbit", "set up health", or when `krnl health status` says it is not connected. Needs KRNL0 0.21 or newer.

KRNL0 reads the watch through **a Google key of the person's own**. Google's **Personal mode** makes a project and a Desktop key that work only for the person who made them: no website, no domain, no publishing, no verification, no "unverified app" page, and no sign-out after 7 days. It takes about three minutes. Google has no command for Personal mode, so the steps happen in the browser; you walk the person through them one at a time, or click through for them if you can use their browser or screen.

The older route (consent screen External, then **Publish app**) is blocked for many personal projects since late 2026, and a project left in Testing blocks everyone not on its test list. Don't use it.

## What you may and may not do

- **They sign in, type codes, accept terms and allow.** Every Google sign-in, every 2-Step Verification code, the "I agree to the Google API services user data policy" box, and every "Allow" or "Continue" on Google's consent screen are theirs to click. Never type their password or a code.
- **Never read or print the key.** The downloaded `client_secret_….json` holds a secret. Don't `cat`, open, copy or paste it; don't put its contents in a command. Hand KRNL0 the file path (`--client "<path>"`) or let it find the file (`--find`).
- **Setting up is not reading.** `health setup` and `health connect` don't need the person's OK to read health data. Reading it afterwards still does (see [health-and-coach.md](health-and-coach.md)).
- **Ask before you drive their browser or screen.** If you can (a browser tool, computer use), offer it first. Then say which page you open and what you are about to press, and hand over at every sign-in, code, terms or Allow screen.

## Report to KRNL0 as you go

The person can watch your progress live in the Health window ("Let my AI help"). Report each step with one short line:

```bash
krnl health setup ai start --agent "<your name, e.g. Claude Code>"   # first: KRNL0 shows you are connected
krnl health setup ai <step> --note "<one short line>"
```

Steps: `twostep`, `personal`, `api`, `key`, `connect`, `done`. Use `user` when you wait for the person ("Tick the agreement box and press Create"), `stuck` when something fails. `krnl health setup --find` and `krnl health connect own` log `key`, `connect` and `done` themselves. The person can also copy a ready-made prompt from that window, or get it with `krnl health setup --prompt`.

## Steps

### 0. Check where they are

```bash
krnl health status
```

If it is already connected, stop and say so. Ask them to open the Google Health (Fitbit) app on their phone once with the same Google account, so there is data to read.

### 1. twostep: 2-Step Verification

Google Cloud only opens for accounts with 2-Step Verification; without it they see "Access blocked". If their phone already confirms their Google sign-ins, it is on. Otherwise: https://myaccount.google.com/signinoptions/twosv · sign in · **Turn on 2-Step Verification** · follow Google (a code or a prompt on the phone) until it says it is on.

### 2. personal: make the key

https://console.cloud.google.com/auth/overview/personal

- Sign in with the same account if Google asks.
- Leave **Create a new project** (Google names it `personal-mode-app`) and **Desktop app** as they are. Leave the name and the other box.
- They tick **I agree to the Google API services user data policy**, then **Create**. Wait until the client ID and secret show.
- **Download JSON**. No button? Open **Clients** on the left and press the download arrow next to the new client. Leave the file in Downloads.

### 3. api: turn on the Google Health API

https://console.cloud.google.com/apis/library/health.googleapis.com

- In the project picker at the top left, choose **personal-mode-app** (the project step 2 made, not an older one).
- Press **Enable**. "Manage" or "API enabled" means it is already on.

### 4. key: hand the key to KRNL0

```bash
krnl health setup --find          # takes the newest client_secret_….json from Downloads
# or: krnl health setup --client "<path to the file>"
```

### 5. connect

```bash
krnl health connect own           # opens Google's sign-in in their browser
```

Tell them what they'll see: Google's sign-in, then the boxes for their health data. They pick the account, tick every box (heart rate is required) and press Continue. A Personal key shows no "unverified app" page. These need the KRNL0 window open (exit 2 otherwise).

### 6. done

```bash
krnl health status
```

Connected: say so in one line, and offer the Health window (`krnl health window`) or a first brief. The brief needs their OK to read health data first.

## When it goes wrong

| Message | What to do |
|---|---|
| "Access blocked", or Google asks to turn on 2-Step Verification | Do step 1 first, then reload. |
| A "Publish app" or "verification" screen | Ignore it: Personal mode needs neither. They are on an old project; open the Personal mode link again. |
| The API page shows another project | Pick `personal-mode-app` in the project picker, then Enable. |
| No `client_secret_….json` in Downloads | Step 2 wasn't finished, or the file was saved elsewhere: ask for the path, use `--client`. |
| Google says the API is not enabled | Step 3 was done in another project: enable it in `personal-mode-app`. |
| Connected but no data | They haven't opened the Google Health / Fitbit app on the phone with this account, or the watch hasn't synced yet. `krnl health sync` later. |

To undo: the person can disconnect in the Health window. If you run `krnl health disconnect`, KRNL0 only asks them to confirm in the window.
