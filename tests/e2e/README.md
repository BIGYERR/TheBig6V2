# The e2e

`npm run e2e` in `tests/` (`e2e/launch.ts`) runs the whole suite in Docker. Nothing runs a browser on the host. It covers
two surfaces, the collage's two bands: the **website** and the **admin**, as the backend serves them. The app's own
journeys, the Angular build under nginx and their parity against the single-file page went with the old app at the
delete step (MIGRATION.md phase 5); the Expo app's journeys are the Maestro flows in `../maestro/`, which CI's
`native (Expo)` job runs.

1. It copies the old page for the backend image (`../../backend/scripts/app-bundle.ts`, Node alone: the repo root's
   `index.html`, frozen at its last build since the delete step), then `docker compose` builds two images:
   - **backend**, from `../../backend/Dockerfile`: the website at `/`, the admin at `/admin/` and the old page at
     `/app/`, started with the project's local development login (admin / asylum) and no stored devices.
   - **runner**, from `e2e/Dockerfile`: the Puppeteer suite in TypeScript (`e2e/*.ts`, run by Node's type stripping) in
     the tests package, with `@ia/core` (it reads versions through its semver) and the Chrome for Testing build that the
     lockfile's Puppeteer pins. Chrome for Testing ships native ARM64 Linux builds, so it runs at full speed on Apple
     silicon.
2. The backend starts. The runner shares its network, so it reaches the backend at `http://127.0.0.1:3000`, the same
   secure localhost origin a dev server has.
3. The runner takes the website and the admin (`e2e/pages.ts`, 10 steps). A step passes when the page it shows answered
   200, its heading or landmark is on screen, its content has rendered, and nothing failed on the way (no console error,
   no uncaught exception, no same-origin request that failed or answered an error the step did not expect). Each step
   is photographed full height, top to bottom:
   - **Website** (`#W01` to `#W04`): the home page at 1440×900 and at a phone width (393×852, @1x so a full page stays
     one capture), then from the phone the two pages it links to on the same host: Staff Login (`/admin/`) and Build my
     program (`/app/`, the old page booting to its home screen).
   - **Admin** (`#A01` to `#A06`, 1440×900): two devices check in first, so every section has rows. Then the login,
     each section after signing in (Overview, Devices, Versions, Server, the list in `../../frontends/admin/admin.ts`, which
     a unit test holds the journey to), and the signed out screen after Log out.
4. It copies the report out of the runner container (`docker cp`; nothing is bind-mounted) into the run's own folder,
   `../temp/runs/<stamp>-e2e/artifacts/`, so every run is kept (`../temp/latest/e2e` is the newest), then tears the
   containers down:
   - **`index.html`**: one self-contained page. Every screenshot is embedded as a data URI, and the styles and script
     are inline. It can be mailed or moved on its own. Click a screenshot to see it full size. The runner refuses to
     write it if anything in it points outside the file.
   - **`collage.png`**: every screen on one image, in two titled bands read top to bottom: WEBSITE, ADMIN. Each band's
     bar names it, says what it shows and counts its passes; the header carries the totals and the version of the page
     at `/app/` as a label. Each band has its own tile width: the pages at their full size (1440 wide, or 393 for the
     phone, under a label never narrower than 786). A page taller than its band allows (14000 px for the website, 4000
     for the admin) is scaled down to fit, never cropped. Every screen sits under a label with its number, page name,
     journey and step id, and PASS or FAIL; one that failed is outlined in red. The numbers match the report's, so
     "#W02 website-phone/site-home-phone" means the same screen in both. Chrome draws only the header, the band bars and
     the labels; `composeCollage` copies the screenshots in on an RGB canvas (pngjs).
   - `docker/`: the app bundle, the docker build, up, cp and down output, and `backend.log`, the backend's own log of
     every request it served, saved before the containers go.
   The run's `events.log` has each phase and each step's PASS or FAIL as it happened; `output.log` has everything
   printed. Run outside the run log (it cannot write `../temp/`), the report goes to `e2e/report/`.

Determinism: the real clock (the admin compares times with a live server), seeded `Math.random`, animations off, and
reduced motion asked for, so the site shows every section without scrolling it into view; web fonts and layout settled
before each screenshot; Chrome flags for repeatable pixels; the bug form's endpoint blocked, so a run never files a real
report.

Screenshots come from Chrome on Linux, so text is rendered by Linux's font stack. Glyphs the pages' web font lacks fall
back to the image's DejaVu, Liberation and Noto Color Emoji fonts.

A failed step stops only its own journey, and the run exits 1 if any step fails or the collage cannot be written. The
collage is drawn in a Chrome of its own, opened after the journeys' Chrome has closed: each of its captures has 30
seconds, a capture past that ends the try, and the next of three tries opens another Chrome.

Options: `E2E_ONLY=website-phone,admin` runs just those journeys (`website-desktop` names the other; step numbers stay
the full suite's), `E2E_KEEP=1` leaves the backend up afterwards and prints its address, `E2E_BACKEND_PORT` pins its
host port (default: any free port).

The compose project is named after the checkout (`iron-asylum-e2e-<hash of its path>`), so two checkouts or worktrees
can run the suite at the same time without sharing containers, images or a port.

Its own code is tested like the rest of the suite: the collage layout, the report, the step list and the image
cleaning in `../unit/e2e-*.test.ts`.
