# Putting Chirp AR online (GitHub Pages) – step by step

GitHub Pages is free web hosting with the `https://` that phones need for the camera.
Allow about 30 minutes the first time. After that, updating takes about a minute.

**Free plan limits:** up to 1 GB of files and a soft limit of about 100 GB of downloads
a month. A visit costs about 4 MB the first time (tracking engine + target + clip), and the
browser caches the engine afterwards. That works out to roughly 20,000+ visits a month.
The repository has to be **public**, so anyone could find and download the clips. That's
normal for a public AR experience.

---

## Part 1 – Create the GitHub account and app (one time)

1. Go to **github.com** → **Sign up**. Pick a username you're happy to see in a web
   address (e.g. `sergeantchirp`). Verify your email.
2. Download **GitHub Desktop** from **desktop.github.com**, install it, and sign in with
   the same account (**File → Options → Accounts**).

## Part 2 – Put the project on GitHub (one time)

1. In GitHub Desktop: **File → Add local repository…** → **Choose…** → select
   `E:\Sergeant Chirp Dispatch\Oblong\chirp-ar` → **Add repository**.
2. It will say this isn't a repository yet. Click the **create a repository** link.
   - Name: `chirp-ar`
   - Leave everything else as is → **Create repository**.
3. Click **Publish repository** (top bar).
   - **Untick "Keep this code private"** (Pages needs it public on the free plan).
   - **Publish repository**.

The `source-files` folder is skipped on purpose, so your full-size originals stay on your PC.

## Part 3 – Turn on GitHub Pages (one time)

1. Go to **github.com/YOUR-USERNAME/chirp-ar** in a browser.
2. **Settings** (top tab) → **Pages** (left menu).
3. Under **Build and deployment**: Source = **Deploy from a branch**,
   Branch = **main**, folder = **/ (root)** → **Save**.
4. Wait 1–3 minutes and refresh. A box shows your address:
   `https://YOUR-USERNAME.github.io/chirp-ar/`
5. The Pawling page is at: `https://YOUR-USERNAME.github.io/chirp-ar/pawling/`

You can test on phones now, even before setting up the custom address.

---

## Part 4 – Use ar.sergeantchirp.com (recommended before printing any QR codes)

QR codes are permanent once printed, so set up the final address **first** and make
the codes from it.

### Step A – Tell GitHub the address
1. Repo → **Settings → Pages → Custom domain** → type `ar.sergeantchirp.com` → **Save**.
   (GitHub adds a small file called `CNAME` to your project. Leave it there. Next time you
   open GitHub Desktop, click **Fetch origin / Pull** once so your PC has it too.)

### Step B – Add a DNS record where your domain is managed
You need **one** record:

| Type | Name / Host | Value / Points to |
|---|---|---|
| CNAME | `ar` | `YOUR-USERNAME.github.io` |

Where to add it:
- **If you bought the domain through Weebly/Square:** in Weebly, go to the domain settings
  for sergeantchirp.com and find **DNS / Advanced DNS** (Square Online calls it
  *Domains → Manage → DNS records*). Add the CNAME there.
- **If you bought it elsewhere** (GoDaddy, Namecheap, Google/Squarespace Domains, Network
  Solutions…): log in there → DNS settings for sergeantchirp.com → add the CNAME.
- Not sure? Look up `sergeantchirp.com` on **lookup.icann.org**. The "Registrar" line
  says who manages it.

This only adds the `ar.` part. Your main Weebly site at sergeantchirp.com is not affected.

### Step C – Turn on HTTPS
1. Wait for DNS. It's usually 15 minutes but can take up to 24 hours.
2. Back in **Settings → Pages**, once the domain check turns green, tick **Enforce HTTPS**.
   (If it's greyed out, GitHub is still getting the certificate. Check again later.)
3. Done: `https://ar.sergeantchirp.com/pawling/`

---

## Part 5 – Link from the Weebly site

Use a normal **button or link** in Weebly that points to
`https://ar.sergeantchirp.com/` (the list of sites) or straight to a site, e.g.
`https://ar.sergeantchirp.com/pawling/`.

**Don't embed it** (Weebly "Embed code" / iframe). Phones usually block the camera inside
embedded frames.

---

## Updating later

Edit files → GitHub Desktop → write a summary → **Commit to main** → **Push origin**.
The live site updates in 1–2 minutes.
