# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions
follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.14.0] - 2026-12-29

### Changed

- **On the server, the app is at `/ilusia/`,** such as
  `https://<server name>.<tailnet>.ts.net/ilusia/`, next to the server's other tools on the same
  address. The old address, `/`, sends there. The image is built with `--base-href /ilusia/`
  (`BASE_HREF` in the `Dockerfile`), the app asks for its service with relative paths (`api/...`),
  and the service also takes `/ilusia` away from a path that still has it. `npm start` keeps the
  app at `/`.

## [1.13.1] - 2026-12-24

### Changed

- **Dependencies:** Angular 22.3.4 (build and CLI 22.3.2), jsdom 31.3.0, prettier 3.10.3 and the
  MongoDB driver 7.10.1, all patch or minor versions. The MongoDB driver 8, a major version, and
  TypeScript 7, which Angular 22.3 does not support, are left for later.

## [1.13.0] - 2026-12-24

### Added

- **A «?» next to the title of each page** of the sections (Ventas, Pedidos, Inventario, Clientes,
  Descuentos, Caja, Reportes, Historial, Respaldos and Usuarios, in their lists, details and forms).
  It opens the help with only what belongs to that section, such as the states of the orders in
  Pedidos, under «Ayuda de Pedidos»; «Ver toda la ayuda» shows all of it again.

## [1.12.0] - 2026-12-22

### Added

- **A help page, «Ayuda», at `/help`.** The **?** next to the name, or «Ayuda» in «Más» on the
  phone, opens it. It explains each icon button, each label as it looks (such as «Pendiente de
  pago», «Por preparar», «Agotado» or «Corte hecho»), what is done in each section and the words of
  the app (folio, anticipo, apartado, existencia and disponible…). Buttons at the top jump to each
  part, and a search field finds any entry. An employee sees only what belongs to the sections they
  may reach, and the buttons that change things only where they may change them. It also explains
  the magnifier of the search fields, such as the customer's.

### Changed

- **The customer of a new sale is searched by typing.** «Cliente» in «Nueva venta» is now a field:
  typing part of the name, email or phone lists up to 8 customers that match, without minding
  capitals or accents, picked with a click or with the arrows and Enter. The list floats over the
  page, and the chosen customer shows on two lines, the whole name and the phone below; pressing it
  searches another. The cross, or erasing the text, leaves the sale to «Público en general».
- **The customer of an order is searched the same way.** «Cliente» in «Nuevo pedido» and when
  changing an order is now the same search field as in «Nueva venta», with «Elige un cliente» until
  one is chosen. A customer removed after ordering is still shown in their order.
- **«Entregado» is grey on the order page too,** as in the orders list: finished, nothing left to
  do. Green stays for «Listo para entregar», which needs someone to act.

### Fixed

- **The app's parts are kept by the browser again.** Only the parts whose name was all capitals
  and digits were kept; the others, most of the app, were fetched again on every visit, since
  their names also carry lower case, `_` or `-`. Now every script and style named after its
  content is kept, so screens open faster; anything else is still checked each time, so updates
  keep arriving.

## [1.11.0] - 2026-12-21

### Changed

- **«Mi perfil» is its own page, at `/profile`.** The name at the top, or in «Más» on the phone,
  opens it instead of a window, so it can be reloaded, bookmarked and left with the back button.
  «Cambiar contraseña» on it opens the same dialog as the key. It shows an employee only the
  sections they may reach; with none, it says so.
- **Without a known session, only the sign-in screen.** When the app cannot check who is signed in,
  such as when the service cannot be reached, it shows the sign-in screen instead of the menu with
  «Sin conexión con la base de datos»; trying to sign in then says there is no connection. While it
  checks, only «Cargando…» is shown, not the menu. If the session is still there when the
  connection comes back, the app opens by itself on coming back to it.

### Fixed

- **The main buttons never turn white.** In Safari, the «Entrar» button of the sign-in screen could
  be drawn white, hiding its white text, on opening any address of the app without a session. The
  buttons no longer take the browser's own look, and have a solid blue under their gradient.

## [1.10.0] - 2026-12-21

### Added

- **«Mi perfil».** Clicking one's name at the top, or in «Más» on the phone, opens a window with
  the name, the user, the role and what one may do in each section; an administrator sees that
  they may do everything. From it one can also change the password.

## [1.9.0] - 2026-12-21

### Security

- **The files and backups APIs know the requests come from Ilusia.** The service sends the
  `INTERNAL_API_KEY` secret of Infisical in an `X-Internal-Key` header with every request it
  forwards to them. From version 1.2.0 of the files API and 1.1.0 of the backups API, they answer
  nothing else, so another program on the server cannot read the photos or restore a backup by
  calling them directly. It warns on start when one of them is set and the key is missing, and
  `npm start` does not pass the key to `ng serve`.

## [1.8.1] - 2026-12-21

### Security

- **The pages say what they may load.** The app's pages now send a `Content-Security-Policy`: they
  load scripts, styles and data only from the store itself, run only the inline script the build
  wrote, and cannot be shown inside other sites. If someone managed to slip a script into a page,
  the browser would not run it.
- **The store's name always uses HTTPS.** The pages ask the browser to keep using HTTPS for the
  store's name for a year (`Strict-Transport-Security`).

## [1.8.0] - 2026-12-21

### Security

- **Each employee receives only the data of their sections.** The service sent all the store's
  data to anyone signed in, even what their screens do not show. Now it sends each collection
  only to who may see a section that uses it: for example, who only sees the inventory no longer
  receives the customers, the expenses or the cash cuts, and who only sells no longer receives the
  purchases, the expenses or the cash cuts. The data API does the same.
- **Who sells changes only the stock of the products.** A sale takes the products it sells out of
  the stock, so who may sell could change products; a hand-made request could change their
  prices, costs or names, add them, delete them or reorder them. Now only who may change the
  inventory does that; anyone else may only change how many are in stock, of products that exist.
  A seller whose screen has older data gets it again and the sale is retried, as always.
- **No one deletes a sale or an order.** The app cancels them instead, and the service now
  refuses deleting them, for every user.

## [1.7.7] - 2026-12-18

### Security

- **Permissions that are not valid allow nothing.** An employee whose saved permissions could not
  be read, such as an unknown section or level, was given every section, as an administrator. Now
  they are given none, on the service and on the screens. Users without permissions saved, from
  before they existed, still have every section, as before. The sign-in and data APIs change the
  same way.

## [1.7.6] - 2026-12-18

### Added

- **Sliding into an item and back.** Within a section, going from a list to one of its items or to
  «Nuevo», the new screen slides in from the right in 0.2 seconds while the old one fades out;
  coming back, it slides in from the left. Between sections the page only fades, as before.
- **Dialogs that appear smoothly.** A dialog, such as the one to cancel an order, appears with a
  fade, growing a little, while the page behind darkens; on the phone it comes up from the bottom.
  Neither moves on devices set to reduce motion.

### Removed

- **A tool's log from the repository.** The log of a local code index, `.kiri/index.duckdb.daemon.log`,
  had been in the repository since the first commit, although `.gitignore` already leaves `.kiri`
  out. It is no longer tracked; each computer keeps its own copy.

## [1.7.5] - 2026-12-18

### Added

- **A fade between screens.** Going to another screen, the page fades from one to the other in
  0.15 seconds, while the bar on top and, on the phone, the tabs at the bottom stay still. There is
  no fade when the screen stays the same, nor on devices set to reduce motion. Browsers without
  view transitions change screen as before.

### Fixed

- **A test that failed now and then.** The test that the history keeps no personal data of a customer
  looked for a pattern of digits, which a random id could also contain. It now looks for the exact
  values.

## [1.7.4] - 2026-12-16

### Added

- **Refreshing the app on the phone.** Opened from its icon on the home screen, the app had no way
  to be refreshed. The top bar has an «Actualizar» button next to the bell on phones and tablets,
  and wherever the app is opened from its icon. It opens the app again only if the service answers,
  so that the page is never left blank.
- **Up to date on coming back.** On going back to the app, or when the connection does, it reads what
  changed meanwhile, without losing what is being written.

## [1.7.3] - 2026-12-16

### Added

- **Canceling an order from the list.** «Funciones» has a «Cancelar pedido» button for each order
  still to be delivered, next to «Entregar». It opens the same confirmation as the order page, which
  now also says whose order it is and, if there is an unused deposit, asks whether it is given back.
  Only who may change the orders sees it.

## [1.7.2] - 2026-12-15

### Added

- **Tests of the screens that handle money.** A new sale, an order, its delivery, a return and a
  payment are now tested as a person uses them, by writing in their fields and pressing their
  buttons: the totals, the change, the discounts, the deposits, what is left owed, and that nothing
  is recorded if an amount is not valid or the connection is lost.
- **Tests of the forms and of an order's page.** Adding and changing products, customers and
  discounts, recording a purchase, and marking an order as ready, canceling it or removing its
  deposits are tested the same way.
- **Tests of the rest of the app and of the service.** Every other screen is now tested too: the
  lists with their searches and filters, the details, the cash, the reports, the history, the
  backups, the labels and the receipts, signing in, and that each address opens its screen only to
  who may see it. So are the communication with the service, saving to MongoDB (with a stand-in for
  its driver, in memory) and the whole service without the other APIs. At least 90 % of the code
  must be covered by tests.

### Changed

- **Clearer code where the analysis pointed it out.** The lists of days and of backups say how they
  are sorted, and what is started without waiting for it is marked so. The screens start reading
  their data when they are shown, not while they are being created, and checking an email or the
  Infisical settings takes the same time however long the text is. The app works as before.

## [1.7.1] - 2026-12-15

### Changed

- The top bar with the menu now always stays at the top of the screen while the page scrolls, on
  a computer too (before, only on the phone). The cart of a sale, order or purchase stays just
  below it, and the alerts of the bell open next to it however far down the page is.

### Fixed

- **Saving when the app is opened by address over plain HTTP.** From another device, such as
  `http://192.168.1.20:4200`, nothing could be saved and the app said that the data had changed:
  there browsers do not offer the function that makes the ids. Now the app makes them itself.

## [1.7.0] - 2026-12-15

Not published on its own: its changes come with 1.7.1.

- **Update the files API to 1.1.0 with this version.** On the server, with `FILES_API_URL` set,
  ilusia-files-api 1.1.0 now deletes the unused photos; update it first
  (`cd ~/ilusia/files-api && git pull && ./scripts/up-server.sh`, see
  [deployment](docs/deployment.md), step 5).

### Added

- **A check that the four copies of the permission rules agree.** `npm run test:server` now
  compares the screens' sections, levels and `can` with the service's
  (`server/permissions-copies.test.mjs`). `npm run check:permissions`
  (`scripts/check-permissions.mjs`) runs the rules of ilusia-auth-api and ilusia-data-api with
  Python on the same cases as the service and lists every answer that differs. A new `Permissions`
  workflow runs it on every push and pull request, every Monday and by hand. Nothing in the app
  changes.
- **Notes and repeated reminders for the customers to contact.** In «Clientes por contactar», and on
  the order page, a dialog writes down whether the customer was contacted («Ya lo contacté») or does
  not answer («No contesta»), with an optional note. Who does not answer leaves the bell and comes
  back after the time chosen, from 15 minutes to 4 hours (1 hour by default), and the app announces
  it again each time that long passes, until they are contacted or the delivery time comes.
  Meanwhile they stay in the list, with the last attempt, its note and the time of the next
  reminder. The order page shows every attempt under «Contacto con el cliente», and the history
  records them too. The reminders are shown while the app is open.

### Changed

- **The files API deletes the unused photos.** With `FILES_API_URL` set, the service no longer
  deletes, when it starts, the photos no product has used for more than a day: ilusia-files-api
  1.1.0 does it, when it starts and every day after. Install that version of the files API with
  this one; with an earlier one, nobody deletes them, which only takes space. Without
  `FILES_API_URL`, nothing changes.
- **The check mark of «Clientes por contactar» opens that dialog** instead of marking the customer
  as contacted right away, so a note can be added.

## [1.6.0] - 2026-12-14

### Added

- **Saving the data through the data API.** With `DATA_API_URL` set, the service forwards reading
  the data (`GET /api/data`) and saving changes (`POST /api/changes`) to a separate service,
  ilusia-data-api (Python, FastAPI), as they came, and asks it for the revision the live notices
  start from. It writes the collections exactly as this service does, byte for byte, so nothing
  moves and the backups API keeps working on the same data. This service still checks each
  request's session and sends the live notices. Without it, nothing changes.
- **What each employee may do, section by section.** In «Modificar usuario» (and when adding one),
  an administrator chooses for each employee, in each section, «Sin acceso» (no access: the section
  leaves the menu), «Ver» (view: it is shown, but nothing in it can be changed) or
  «Modificar» (change: view and do everything in it), side by side in one bar; reports and the
  history can only be seen, and for the backups the highest level is «Crear» (view and make them). Buttons for all, «Todo», «Solo ver» and
  «Nada», set every section at once. The app hides the sections, pages and buttons that are not
  allowed, and the service refuses them too: a save that changes what the user may not change,
  listing or making backups and uploading photos answer `403` with the code `not-allowed`, and the
  app then says «No tienes permiso para…» and reads the permissions again. Administrators may do
  everything, and so may the users from before, until someone chooses for them. A sale also takes
  the products it sells out of the stock, and an order makes its sale when delivered, so selling
  or delivering does not need «Inventario» or «Ventas». The data is still read whole by every
  signed-in user, since the other screens need it. With `AUTH_API_URL`, the users are kept by
  ilusia-auth-api, which needs version 1.1.0 for the permissions.

### Fixed

- **A change to a user through the sign-in API only accepts user ids.** The id went on encoded a
  second time; now only ids made of letters, digits and dashes, like the ones the users get, are
  passed on as they are, and anything else is not found.

### Changed

- **The server saves the data through the data API, and keeps the users with sign-in API 1.1.0.**
  `compose.yaml` sets `DATA_API_URL=http://127.0.0.1:4340`, so ilusia-data-api 1.0.0 must be
  running next to the app before updating (see [deployment](docs/deployment.md), step 8), and
  ilusia-auth-api must be updated to 1.1.0 for the permissions (step 7). The first administrator
  is now step 9.
- **The cash cut and the discount codes are only made by who may change them.** The days that end
  are closed, and the discounts without a code get one, from the app of a user with «Ver y
  modificar» in «Caja» or «Descuentos»; moving what an old browser had stored waits for a user who
  may save all of it.
- **The day summary on the home page** shows only the cards of the sections the person may see.
- **Tests of signing in through the sign-in API:** the service with a made-up sign-in API and a
  database in memory, from signing in to the users screen, the live notices that end with the
  session and the answer when the API cannot be reached. The same for the data API, with the
  notices each save sends; both share `server/testing.mjs`.

## [1.5.0] - 2026-12-14

### Added

- **Signing in through the sign-in API.** With `AUTH_API_URL` set, the service forwards signing
  in and out, the session, one's own password and the «Usuarios» (users) screen to a separate
  service, ilusia-auth-api (Python, FastAPI), with each device's address and whether the page uses
  HTTPS. It keeps the same users and sessions in the same format, so nobody has to sign in again.
  This service still checks every other request's session. Without it, nothing changes.

### Changed

- **The server signs people in through the sign-in API.** `compose.yaml` sets
  `AUTH_API_URL=http://127.0.0.1:4330`, so ilusia-auth-api 1.0.0 must be running next to the app
  before updating (see [deployment](docs/deployment.md), step 7). The first administrator is now
  step 8.

## [1.4.2] - 2026-12-14

### Security

- **The limit on wrong passwords cannot be skipped.** Attempts sent at once were all checked
  before the first one counted; now each one counts before its password is checked.
- **Nobody can lock a user out from another device.** The 5 wrong passwords count per user and
  device. A device also stops after 20 wrong passwords with any user names, and a user after 50
  from all devices together. Made-up user names are forgotten after 15 minutes.
- **The history cannot be changed or erased.** The service keeps the entries already recorded,
  whatever a save sends.
- **Live notices end with the session.** Signing out, or being turned off, closes them at once, so
  that tab shows the sign-in screen.
- **There is always an active administrator,** even if two of them turn each other off at once.

### Changed

- **The history also shows the user name** under the person's name, so two people with the same
  name can be told apart, and it can be searched by it.
- **Development:** `ng serve` passes each device's address to the service (`xfwd`), for the
  limits above. TypeScript stays at 6.0, the version Angular 22.3 supports, and Dependabot no
  longer proposes new TypeScript minor or major versions.

## [1.4.1] - 2026-12-14

### Changed

- **The sign-in screen shows the store's logo** across the top of its card, which sits in the
  middle of the screen. The version line at the bottom is shown only after signing in.

## [1.4.0] - 2026-12-14

### Added

- **Sign-in with users and passwords.** Each person enters Ilusia with their own user and
  password, and stays signed in for 30 days on that device. There are two roles: an
  **administrator** does everything, and an **employee** does everything except manage the users
  and restore backups. The header shows who is signed in, with buttons to change one's own
  password and to sign out (in the «Más» sheet on a phone).
- **«Usuarios» (users) screen,** for administrators: add users, change their name, role or
  password, and turn them off or on. Nobody can turn themselves off or remove their own
  administrator role, and there is always one active administrator.
- **The history shows who made each change,** in a new «Usuario» (user) column, and it can be
  searched by user. Changes made before this show «—».
- **`npm run users`** creates the first administrator (`add`), sets a new password for anyone who
  forgot theirs (`password <user>`) and lists the users (`list`). On the server it runs inside the
  container, as [Running it on the server](docs/deployment.md) explains.

### Changed

- **The app and every `/api` route now need a signed-in user,** except signing in itself. After
  updating, create the first administrator before opening the app. Passwords are stored as
  scrypt hashes and sessions as the SHA-256 of a random token, in the new `users` and `sessions`
  collections, which are not part of the backups. After 5 wrong passwords for a user, signing in
  as that user waits 15 minutes.

## [1.3.0] - 2026-12-14

### Added

- **Backups through the backups API.** With `BACKUPS_API_URL` set, the service forwards the
  «Respaldos» (backups) screen to a separate service, ilusia-backups-api (Python, FastAPI), which
  makes the backups every 10 minutes and restores them, and makes none of its own. It writes the
  same files in the same folder, so the backups made before keep working. Without it, nothing
  changes.

- **Repository.** A CI workflow runs the tests, the format check and the build on every push and
  pull request. Contributing guide, security policy, code of conduct, issue and pull request
  templates, and monthly dependency updates (Dependabot) for `develop`.

### Changed

- **On the server, the backups go through the backups API.** `compose.yaml` sets
  `BACKUPS_API_URL`, so the backups API must run next to the app, as
  [Running it on the server](docs/deployment.md) explains. It uses the same backups folder.

## [1.2.0] - 2026-12-14

### Added

- **Reports.** A new «Reportes» (reports) section shows how the business did in a period: today,
  this week, this month, last month, the last 30 days, this year or any dates. It has the sales,
  the profit (sales minus discounts, returns, the cost of what was sold and the expenses), the
  merchandise bought, the expenses, the money that came in and went out by payment method, what
  customers owe, the deposits of orders not delivered, a chart of sales by day, month or year, the
  best-selling products, the best customers, purchases by supplier, the largest expenses, the
  inventory and its value by category, and the orders. Sales and profit are compared with as many
  days right before. It downloads as an Excel workbook with a sheet for each part, and prints, or
  saves as PDF, without the menu or the controls.
- **Version at the bottom.** A small line at the foot of every screen shows the version of the app,
  taken from `package.json`.

### Changed

- **Photos through a separate API.** When `FILES_API_URL` is set, such as in the new `local.env`
  that `npm start` reads, the service forwards the photos (`/api/files`) to the files API, a Python
  service in a container that keeps them in the same MongoDB collection. Without it, nothing
  changes.
- **On the server, photos go to the files API.** The container sets
  `FILES_API_URL=http://127.0.0.1:4310`: the files API runs in its own container next to it.
- Excel downloads can have several sheets.
- On paper, tables stay tables even when the page is narrow.

## [1.1.0] - 2026-12-14

### Added

- **Partial deliveries of orders.** The deliver dialog lets you choose how many of each product
  are handed over. Each part becomes its own sale, with its share of the discount; the deposits pay
  the first ones. The order shows «Entregado en parte» (partly delivered), only reserves what is
  left, and asks for the date and time of the rest, which alerts, reminders and WhatsApp messages
  use. The order page lists each delivery with its sale, and the receipt shows them too.
- **Combined payments.** A sale, or what is due when delivering an order, can be paid with several
  methods at once («Combinado»): each method with its amount, adding up to the total. The sale
  shows each payment, and the receipt how much was paid with each method.
- **Part paid now.** With «Pendiente de pago», a part can be paid on the spot («Abono ahora»), and
  only the rest is left owed. It works for new sales and for order deliveries.
- **Selling with a part handed over later.** In a new sale, «Entregar una parte después» lets you
  choose how many of each product leave now; more than there is can be sold. What leaves becomes
  the sale, and the rest an order of the customer, partly delivered. What is paid goes first to the
  sale, and anything beyond it is a deposit of the order. A breakdown shows what is charged on
  delivery.
- **Discount per product.** In a new sale, each product can get its own discount, in pesos per
  unit. The discount of the whole sale goes on what is left. The sale page and the receipt show
  the price before and after it.
- **Monthly payments.** What a pending sale leaves owed can be split into 2 to 6 monthly payments,
  without interest. Paying more than one moves the next ones ahead. The next unpaid one is the due
  date for alerts, reminders and the pending list; the sale page shows the plan and the receipt
  lists it.
- **Running it on the server.** A `Dockerfile` and `compose.yaml` run the app and its service in
  one container on the store's server, published in the Tailscale network with `tailscale serve`.
  It reads its settings from Infisical's API with the server's own machine identity. `npm run
serve` serves the built app together with the service. See `docs/deployment.md`.
- **Phone layout.** On narrow screens (up to 48rem) the page fills the screen: the top menu
  becomes a bar of tabs at the bottom (Inicio, Ventas, Pedidos, Inventario and «Más» for the rest),
  tables turn into cards with a label on each value, dialogs open as sheets from the bottom, and
  summaries and filters stack. The computer view does not change.

### Changed

- The service also serves requests addressed to an IP address or to a Tailscale name (`ts.net`),
  so the app works from another device when it is started with
  `npm start -- --host 0.0.0.0 --allowed-hosts .ts.net`. Other domains are still rejected.
- If `npm run serve` cannot start, it waits a minute before closing, so the container's restarts
  do not lock the Infisical identity with too many sign-ins.
- The cash cut counts what is charged on delivering an order, and each part of a combined
  payment, as sales in its own method, instead of as payments.
- Payments cannot be removed from a sale without a customer, since it cannot be left owed.
- `npm start` takes its settings (`MONGODB_URI`, `BACKUP_FOLDER`) from Infisical, the **dev**
  environment of the `ilusa_sales_manager` project, and says where it took them from. It signs in
  with the app's own machine identity, whose keys live in the macOS Keychain and do not expire; a
  personal `infisical login` and the `config.env` file are fallbacks, in that order.

## [1.0.1] - 2026-12-11

### Changed

- The README, the changelog and the documentation are now in English. The guides were renamed to
  `features.md`, `architecture.md`, `data-model.md` and `operations.md`.

## [1.0.0] - 2026-12-11

First complete version of Ilusia for the computer.

### Sales

- Sales with search, categories and a **barcode scanner**; a customer or a walk-in buyer.
- Payment in cash (with change), card, transfer or **pending payment** with a due date.
- Partial payments, **WhatsApp** reminders and alerts for overdue sales.
- Editing the products of pending sales, partial **returns** and cancellation.
- Receipt with the logo, as PDF.

### Orders

- Orders with delivery date and time, notes and **deposits**.
- Statuses: to prepare, ready, delivered (becomes a sale) and canceled (with or without a refund).
- Alerts for overdue orders, today's, and customers to contact a day before.
- **Reserved stock**: orders reserve their products in delivery order, and sales only sell what
  is free.

### Inventory

- Products with an automatic SKU per category, **barcode**, up to 5 images, cost, price and
  minimum stock.
- **Merchandise purchases** that raise the stock and average the cost; they can be canceled.
- **Shopping list** with what orders lack and what runs out, ready to record as a purchase.
- **Barcode labels** (Code 128) as a letter-size PDF of 30 per sheet, for one or many products.
- Inventory download as Excel, CSV or JSON.

### Customers, discounts and cash

- Customers with a page of what they owe, what they bought and their payments.
- Discounts by percentage, fixed amount or cost price; on the whole sale, a category or products;
  with a minimum purchase, dates and a unique code (`D-0001`).
- Automatic **cash cut** at the end of each day, cash expenses and cash counting.

### General

- Home page with the **day summary**.
- **History** of every change, with search and filters.
- Notifications, a bell with what needs attention and badges in the menu.
- Data in **MongoDB**: all-or-nothing saves, tabs kept in sync and automatic move of the data
  that was in the browser.
- **Automatic backups** every 10 minutes, restorable from the app.
- Consistent design with the logo's colors. Reusable components and styles: icon button, dialog,
  search field, empty state, back link and summary figures.
- Documentation of the architecture, features, data model and operation, with diagrams.

[1.14.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.14.0
[1.13.1]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.13.1
[1.13.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.13.0
[1.12.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.12.0
[1.11.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.11.0
[1.10.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.10.0
[1.9.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.9.0
[1.8.1]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.8.1
[1.8.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.8.0
[1.7.7]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.7
[1.7.6]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.6
[1.7.5]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.5
[1.7.4]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.4
[1.7.3]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.3
[1.7.2]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.2
[1.7.1]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.7.1
[1.7.0]: https://github.com/ilusCode/ilusia_sales_manager/commit/0a3fde1
[1.6.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.6.0
[1.5.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.5.0
[1.4.2]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.4.2
[1.4.1]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.4.1
[1.4.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.4.0
[1.3.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.3.0
[1.2.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.2.0
[1.1.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.1.0
[1.0.1]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.0.1
[1.0.0]: https://github.com/ilusCode/ilusia_sales_manager/releases/tag/v1.0.0
