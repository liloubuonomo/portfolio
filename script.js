/* Outils */
const app = document.querySelector("#app");
const texte = (balise, classe, contenu) => contenu ? `<${balise} class="${classe}">${contenu}</${balise}>` : "";
const charger = chemin => fetch(chemin).then(reponse => {
  if (!reponse.ok) throw new Error(`Impossible de charger ${chemin}`);
  return reponse.json();
});

/* Page d'accueil */
async function afficherAccueil() {
  const accueil = await charger("accueil.json");
  const projets = await Promise.all(accueil.projets.map(async dossier => ({
    dossier,
    ...await charger(`projets/${encodeURIComponent(dossier)}/projet.json`)
  })));

  document.title = accueil.nom ? `${accueil.nom} — Portfolio` : "Portfolio";
  app.innerHTML = `
    <!-- Logo -->
    ${accueil.logo ? `<section class="accueil-logo d-flex align-items-center justify-content-center"><img src="${accueil.logo}" alt="${accueil.nom ? `Logo de ${accueil.nom}` : "Logo du portfolio"}"></section>` : ""}
    <!-- Présentation -->
    <header class="bloc">
      ${texte("p", "secondaire mb-2", accueil.metier || accueil.formation)}
      ${texte("h1", "mb-3", accueil.nom)}
      ${texte("p", "lead col-lg-8", accueil.accroche)}
    </header>
    <!-- À propos -->
    ${(accueil.a_propos || accueil.logiciels?.length) ? `
      <section class="bloc row g-4">
        <h2 class="col-lg-4">À propos</h2>
        <div class="col-lg-8">
          ${texte("p", "mb-4", accueil.a_propos)}
          ${accueil.logiciels?.length ? `<p class="secondaire mb-2">Logiciels</p><p class="mb-0">${accueil.logiciels.join(" · ")}</p>` : ""}
        </div>
      </section>
    ` : ""}
    <!-- Projets -->
    <section id="projets" class="bloc">
      <h2 class="mb-4">Projets</h2>
      <div class="row g-4">
        ${projets.map(projet => `
          <article class="col-md-6">
            <a class="carte d-block text-decoration-none" href="projets/${encodeURIComponent(projet.dossier)}/index.html">
              ${projet.images[0] ? `<img src="projets/${encodeURIComponent(projet.dossier)}/${encodeURIComponent(projet.images[0])}" alt="">` : ""}
              <div class="p-3">${texte("h3", "h4 mb-0", projet.titre)}</div>
            </a>
          </article>
        `).join("")}
      </div>
    </section>
    <!-- Contact -->
    ${(accueil.email || accueil.telephone || accueil.ville || accueil.instagram || accueil.linkedin) ? `
      <section class="bloc row g-4">
        <h2 class="col-lg-4">Contact</h2>
        <div class="col-lg-8">
          ${texte("p", "mb-3", accueil.ville)}
          ${accueil.email ? `<a class="d-block" href="mailto:${accueil.email}">${accueil.email}</a>` : ""}
          ${accueil.telephone ? `<a class="d-block" href="tel:${accueil.telephone.replace(/\s/g, "")}">${accueil.telephone}</a>` : ""}
          ${accueil.instagram ? `<a class="d-block" href="${accueil.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a>` : ""}
          ${accueil.linkedin ? `<a class="d-block" href="${accueil.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ""}
        </div>
      </section>
    ` : ""}
  `;
}

/* Page projet */
async function afficherProjet() {
  const projet = await charger("projet.json");
  const informations = [projet.discipline, projet.annee, projet.lieu, projet.surface].filter(Boolean);
  document.title = projet.titre || "Projet";
  app.innerHTML = `
    <!-- Navigation -->
    <nav class="bloc d-flex justify-content-between">
      <a href="../../">LILOU</a>
      <a href="../../#projets">Tous les projets</a>
    </nav>
    <!-- Présentation -->
    <header class="bloc row g-4 align-items-end">
      <div class="col-lg-8">
        ${texte("p", "secondaire mb-2", projet.discipline || projet.sous_titre)}
        ${texte("h1", "mb-0", projet.titre)}
      </div>
      <div class="col-lg-4">
        ${informations.length ? `<p class="details-projet mb-0">${informations.join("<br>")}</p>` : texte("p", "details-projet mb-0", projet.details)}
      </div>
    </header>
    <!-- Image principale -->
    ${projet.images?.[0] ? `<figure class="bloc"><img class="image-projet image-principale" src="${projet.images[0]}" alt="${projet.titre || "Projet"}"></figure>` : ""}
    <!-- Description -->
    ${projet.description ? `
      <section class="description-projet bloc row g-4">
        <h2 class="col-lg-4">Le projet</h2>
        <p class="col-lg-8 mb-0">${projet.description}</p>
      </section>
    ` : ""}
    <!-- Galerie -->
    ${projet.images?.length > 1 ? `
      <section class="bloc">
        <h2 class="mb-4">Galerie</h2>
        <div class="row g-4">
          ${projet.images.slice(1).map((image, index) => `
            <figure class="${index % 3 === 0 ? "col-12" : "col-md-6"} mb-0">
              <img class="image-projet" src="${image}" alt="${projet.titre || "Projet"} — vue ${index + 1}">
            </figure>
          `).join("")}
        </div>
      </section>
    ` : ""}
  `;
}

/* Lancement */
(document.body.dataset.page === "projet" ? afficherProjet() : afficherAccueil())
  .catch(erreur => app.innerHTML = `<p class="alert alert-danger">${erreur.message}</p>`);
