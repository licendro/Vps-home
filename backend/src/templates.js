// Modèles par défaut. {{champ}} = valeur saisie ; {{saut_de_page}} = nouvelle page.
// Variables auto : {{numero}} {{date_emission}} {{auteur}} {{fonction}} {{registre}}
const D = (s) => s.trim();
export const DEFAULT_TEMPLATES = [
  {
    slug: 'decret', name: 'Décret gouvernemental', register: 'decrets', min_grade: 7,
    fields: [
      { key: 'objet', label: 'Objet du décret', type: 'text', required: true },
      { key: 'visas', label: 'Visas (vu la loi…, vu…)', type: 'textarea' },
      { key: 'considerants', label: 'Considérants', type: 'textarea' },
      { key: 'articles', label: 'Articles (un par ligne)', type: 'textarea', required: true },
      { key: 'entree_vigueur', label: "Date d'entrée en vigueur", type: 'date', required: true },
      { key: 'annexe', label: 'Annexe (optionnelle, nouvelle page)', type: 'textarea' },
    ],
    body: D(`
<h1>DÉCRET N° {{numero}}</h1>
<p class="center"><b>portant {{objet}}</b></p>
<p>Le Gouverneur,</p>
<p class="pre">{{visas}}</p>
<p class="pre">{{considerants}}</p>
<h2>DÉCRÈTE</h2>
{{#lignes articles}}<p><b>Article {{i}}.</b> {{ligne}}</p>{{/lignes}}
<p><b>Article final.</b> Le présent décret entre en vigueur le {{entree_vigueur}} et sera publié au registre officiel.</p>
<p class="right">Fait le {{date_emission}}<br><br><b>{{auteur}}</b><br>{{fonction}}</p>
{{#si annexe}}{{saut_de_page}}<h2>ANNEXE AU DÉCRET N° {{numero}}</h2><p class="pre">{{annexe}}</p>{{/si}}`),
  },
  {
    slug: 'arrete', name: 'Arrêté', register: 'arretes', min_grade: 5,
    fields: [
      { key: 'objet', label: 'Objet', type: 'text', required: true },
      { key: 'autorite', label: 'Autorité signataire', type: 'select', options: ['Le Gouverneur', 'Le Secrétaire d\'État', 'Le Ministre de la Justice', 'Le Ministre de l\'Intérieur', 'Le Maire'] },
      { key: 'visas', label: 'Visas', type: 'textarea' },
      { key: 'articles', label: 'Articles (un par ligne)', type: 'textarea', required: true },
    ],
    body: D(`
<h1>ARRÊTÉ N° {{numero}}</h1>
<p class="center"><b>relatif à {{objet}}</b></p>
<p>{{autorite}},</p>
<p class="pre">{{visas}}</p>
<h2>ARRÊTE</h2>
{{#lignes articles}}<p><b>Article {{i}}.</b> {{ligne}}</p>{{/lignes}}
<p class="right">Fait le {{date_emission}}<br><br><b>{{auteur}}</b><br>{{fonction}}</p>`),
  },
  {
    slug: 'acte-naissance', name: 'Acte de naissance', register: 'etat-civil', min_grade: 2,
    fields: [
      { key: 'nom', label: 'Nom', type: 'text', required: true },
      { key: 'prenoms', label: 'Prénoms', type: 'text', required: true },
      { key: 'sexe', label: 'Sexe', type: 'select', options: ['Masculin', 'Féminin', 'Autre'] },
      { key: 'date_naissance', label: 'Date de naissance', type: 'date', required: true },
      { key: 'lieu_naissance', label: 'Lieu de naissance', type: 'text', required: true },
      { key: 'pere', label: 'Père', type: 'text' },
      { key: 'mere', label: 'Mère', type: 'text' },
    ],
    body: D(`
<h1>ACTE DE NAISSANCE</h1>
<p class="center">N° {{numero}}</p>
<table class="grid">
<tr><td>Nom</td><td><b>{{nom}}</b></td></tr>
<tr><td>Prénoms</td><td>{{prenoms}}</td></tr>
<tr><td>Sexe</td><td>{{sexe}}</td></tr>
<tr><td>Né(e) le</td><td>{{date_naissance}}</td></tr>
<tr><td>À</td><td>{{lieu_naissance}}</td></tr>
<tr><td>Père</td><td>{{pere}}</td></tr>
<tr><td>Mère</td><td>{{mere}}</td></tr>
</table>
<p>Dressé le {{date_emission}} par {{auteur}}, {{fonction}}, officier d'état civil.</p>
<p class="right">Signature et sceau</p>`),
  },
  {
    slug: 'acte-mariage', name: 'Acte de mariage', register: 'etat-civil', min_grade: 2,
    fields: [
      { key: 'epoux1', label: 'Époux / Épouse 1', type: 'text', required: true },
      { key: 'epoux2', label: 'Époux / Épouse 2', type: 'text', required: true },
      { key: 'date_mariage', label: 'Date du mariage', type: 'date', required: true },
      { key: 'lieu', label: 'Lieu', type: 'text', required: true },
      { key: 'temoins', label: 'Témoins (un par ligne)', type: 'textarea' },
      { key: 'regime', label: 'Régime matrimonial', type: 'select', options: ['Communauté réduite aux acquêts', 'Séparation de biens', 'Communauté universelle'] },
    ],
    body: D(`
<h1>ACTE DE MARIAGE</h1>
<p class="center">N° {{numero}}</p>
<p>Le {{date_mariage}}, à {{lieu}}, ont été unis par les liens du mariage :</p>
<p class="center"><b>{{epoux1}}</b><br>et<br><b>{{epoux2}}</b></p>
<p>Régime matrimonial : {{regime}}.</p>
<p><b>Témoins :</b></p><p class="pre">{{temoins}}</p>
<p class="right">Dressé le {{date_emission}}<br><b>{{auteur}}</b>, {{fonction}}</p>`),
  },
  {
    slug: 'licence', name: 'Licence / Permis', register: 'licences', min_grade: 2,
    fields: [
      { key: 'titulaire', label: 'Titulaire', type: 'text', required: true },
      { key: 'type', label: 'Type', type: 'select', options: ["Port d'arme", 'Licence commerciale', 'Licence de taxi', 'Permis de chasse', 'Permis de pêche', "Licence d'alcool", 'Autre'] },
      { key: 'activite', label: 'Activité / précisions', type: 'textarea' },
      { key: 'validite', label: "Valable jusqu'au", type: 'date', required: true },
      { key: 'conditions', label: 'Conditions particulières', type: 'textarea' },
    ],
    body: D(`
<h1>{{type}}</h1>
<p class="center">Licence N° {{numero}}</p>
<p>Est délivrée à <b>{{titulaire}}</b> la présente autorisation.</p>
<p class="pre">{{activite}}</p>
<p><b>Validité :</b> jusqu'au {{validite}}.</p>
<p><b>Conditions :</b></p><p class="pre">{{conditions}}</p>
<p class="right">Délivré le {{date_emission}}<br><b>{{auteur}}</b><br>{{fonction}}</p>`),
  },
  {
    slug: 'courrier', name: 'Courrier officiel', register: 'courriers', min_grade: 1,
    fields: [
      { key: 'destinataire', label: 'Destinataire (nom + adresse)', type: 'textarea', required: true },
      { key: 'objet', label: 'Objet', type: 'text', required: true },
      { key: 'formule', label: "Formule d'appel", type: 'select', options: ['Madame, Monsieur,', 'Monsieur,', 'Madame,', 'Monsieur le Directeur,'] },
      { key: 'corps', label: 'Corps du courrier', type: 'textarea', required: true },
    ],
    body: D(`
<p class="right pre">{{destinataire}}</p>
<p>Réf. : {{numero}}<br><b>Objet : {{objet}}</b></p>
<p>{{formule}}</p>
<p class="pre">{{corps}}</p>
<p>Veuillez agréer l'expression de ma considération distinguée.</p>
<p class="right">Le {{date_emission}}<br><br><b>{{auteur}}</b><br>{{fonction}}</p>`),
  },
  {
    slug: 'proces-verbal', name: 'Procès-verbal', register: 'pv', min_grade: 1,
    fields: [
      { key: 'nature', label: 'Nature', type: 'select', options: ["Audition", 'Constatation', 'Réunion', 'Saisie', 'Infraction'] },
      { key: 'personnes', label: 'Personnes concernées (une par ligne)', type: 'textarea' },
      { key: 'lieu', label: 'Lieu', type: 'text', required: true },
      { key: 'date_faits', label: 'Date des faits', type: 'date', required: true },
      { key: 'expose', label: 'Exposé des faits', type: 'textarea', required: true },
      { key: 'declarations', label: 'Déclarations (page 2)', type: 'textarea' },
      { key: 'conclusions', label: 'Conclusions', type: 'textarea' },
    ],
    body: D(`
<h1>PROCÈS-VERBAL</h1>
<p class="center">{{nature}} — N° {{numero}}</p>
<table class="grid"><tr><td>Lieu</td><td>{{lieu}}</td></tr><tr><td>Date des faits</td><td>{{date_faits}}</td></tr><tr><td>Rédacteur</td><td>{{auteur}}, {{fonction}}</td></tr></table>
<h2>Personnes concernées</h2><p class="pre">{{personnes}}</p>
<h2>Exposé des faits</h2><p class="pre">{{expose}}</p>
{{#si declarations}}{{saut_de_page}}<h2>Déclarations</h2><p class="pre">{{declarations}}</p>{{/si}}
<h2>Conclusions</h2><p class="pre">{{conclusions}}</p>
<p class="right">Clos le {{date_emission}}<br><b>{{auteur}}</b></p>`),
  },
];
