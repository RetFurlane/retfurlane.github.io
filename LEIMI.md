# Sît de Rêt Furlane · Sito della Rêt Furlane

[Furlan](#furlan) · [Italiano](#italiano)

---

## Furlan

Il sît al è une pagjine sole (`index.html`). Lis Novitâts a stan tal file `novitats.json`. Dôs voltis al dì GitHub al lei i ultins post di Instagram de Rêt, al zonte lis gnovis novitâts e al torne a publicâ il sît. No covente fâ nuie a man.

### Ce che al è dentri

| File | A ce che al covente |
|---|---|
| `index.html` | il sît, par furlan e par talian |
| `novitats.json` | lis novitâts (chês di Instagram e chês zontadis a man) |
| `assets/` | logo e imagjins dai post (`assets/ig/`) |
| `scripts/inzorne_instagram.py` | il program che al lei Instagram |
| `.github/workflows/sit.yml` | la ativitât automatiche (Instagram + publicazion) |

### Ativazion (une volte sole, cirche une ore)

**1. GitHub**
1. Fâs un account su github.com (o un account de Rêt, par esempli `retfurlane`).
2. Cree un gnûf archivi (repository) **public**. Se tu lu clamis `retfurlane.github.io` e l'account al è `retfurlane`, il sît al sarà su `https://retfurlane.github.io`.
3. Cjame ducj i file cun *Add file → Upload files*. La cartele `.github` e je platade su Mac e Windows: se no si cjame, cree il file a man cun *Add file → Create new file*, non `.github/workflows/sit.yml`, e incole il contignût.
4. *Settings → Pages → Source*: sielç **GitHub Actions**.

**2. Instagram e Meta**
1. Te app di Instagram, il profîl @retfurlane al à di jessi **professionâl** (Business o Creator): *Impostazions → Gjenar di account e struments*. Al è di bant.
2. Su developers.facebook.com: *My Apps → Create app*, sielç il câs di ûs par Instagram e po *API setup with Instagram login*.
3. Zonte l'account @retfurlane e frache *Generate token*. Il token al dure 60 dîs. Copilu.

**3. Il token su GitHub**
1. Tal archivi: *Settings → Secrets and variables → Actions → New repository secret*.
2. Non `IG_TOKEN`, valôr: il token di Instagram.
3. Facoltatîf ma conseât: par rinovâ il token in automatic, fâs un *fine-grained personal access token* (github.com → *Settings → Developer settings*) dome par chest archivi, cul permès **Secrets: Read and write**, e salvilu tant che secret `GH_PAT`. Cence `GH_PAT` il token di Instagram al va rifat a man ogni 60 dîs.

**4. Prove**
*Actions → Sit Ret Furlane → Run workflow*. Dopo un minût o doi lis novitâts a son sul sît.

### Cemût che si dopre

- **La prime rie dal post e devente il titul**, il rest il test. Lis riis fatis dome di hashtag no vegnin fûr.
- **Un post che nol à di lâ sul sît:** met `#nosit` te didascalie. Si pues cambiâ la peraule cu la variabile `IG_ESCLUDI` te ativitât.
- **Traduzion taliane:** in `novitats.json` zonte `"it": {"t": "titul", "x": "test"}` a une novitât. La traduzion e reste ancje dopo i inzornaments. Cence traduzion, in talian si viôt il test furlan cu la etichete «in friulano».
- **Novitât a man** (cence Instagram): zonte un element cun `"src": "man"` in `novitats.json`.
- **Facebook:** Instagram al pues condividi in automatic ogni post su la pagjine Facebook (*Centri di gjestion dai accounts* di Meta). Metiti d'acuardi cun Daniele prime di ativâlu.

---

## Italiano

Il sito è una pagina sola (`index.html`). Le Novità stanno nel file `novitats.json`. Due volte al giorno GitHub legge gli ultimi post Instagram della Rêt, aggiunge le nuove novità e ripubblica il sito. Non serve fare nulla a mano.

### Cosa contiene

| File | A cosa serve |
|---|---|
| `index.html` | il sito, in friulano e in italiano |
| `novitats.json` | le novità (quelle da Instagram e quelle aggiunte a mano) |
| `assets/` | logo e immagini dei post (`assets/ig/`) |
| `scripts/inzorne_instagram.py` | il programma che legge Instagram |
| `.github/workflows/sit.yml` | l'attività automatica (Instagram + pubblicazione) |

### Attivazione (una volta sola, circa un'ora)

**1. GitHub**
1. Crea un account su github.com (meglio un account della Rêt, per esempio `retfurlane`).
2. Crea un nuovo repository **pubblico**. Se lo chiami `retfurlane.github.io` e l'account è `retfurlane`, il sito sarà su `https://retfurlane.github.io`.
3. Carica tutti i file con *Add file → Upload files*. La cartella `.github` è nascosta su Mac e Windows: se non si carica, crea il file a mano con *Add file → Create new file*, nome `.github/workflows/sit.yml`, e incolla il contenuto.
4. *Settings → Pages → Source*: scegli **GitHub Actions**.

**2. Instagram e Meta**
1. Nell'app di Instagram, il profilo @retfurlane deve essere **professionale** (Business o Creator): *Impostazioni → Tipo di account e strumenti*. È gratuito.
2. Su developers.facebook.com: *My Apps → Create app*, scegli il caso d'uso per Instagram e poi *API setup with Instagram login*.
3. Aggiungi l'account @retfurlane e premi *Generate token*. Il token dura 60 giorni. Copialo.

**3. Il token su GitHub**
1. Nel repository: *Settings → Secrets and variables → Actions → New repository secret*.
2. Nome `IG_TOKEN`, valore: il token di Instagram.
3. Facoltativo ma consigliato: per rinnovare il token in automatico, crea un *fine-grained personal access token* (github.com → *Settings → Developer settings*) solo per questo repository, con il permesso **Secrets: Read and write**, e salvalo come secret `GH_PAT`. Senza `GH_PAT` il token di Instagram va rifatto a mano ogni 60 giorni.

**4. Prova**
*Actions → Sit Ret Furlane → Run workflow*. Dopo un paio di minuti le novità sono sul sito.

### Come si usa

- **La prima riga del post diventa il titolo**, il resto il testo. Le righe fatte solo di hashtag non compaiono.
- **Un post che non deve andare sul sito:** metti `#nosit` nella didascalia. La parola si può cambiare con la variabile `IG_ESCLUDI` nell'attività.
- **Traduzione italiana:** in `novitats.json` aggiungi `"it": {"t": "titolo", "x": "testo"}` a una novità. La traduzione resta anche dopo gli aggiornamenti. Senza traduzione, in italiano si vede il testo friulano con l'etichetta «in friulano».
- **Novità a mano** (senza Instagram): aggiungi un elemento con `"src": "man"` in `novitats.json`.
- **Facebook:** Instagram può condividere automaticamente ogni post sulla pagina Facebook (*Centro gestione account* di Meta). Accordati con Daniele prima di attivarlo.
