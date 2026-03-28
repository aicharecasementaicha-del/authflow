# AuthFlow — Formulaire Login & Registration

Interface d'authentification moderne, responsive et prête pour un portfolio GitHub.

## Aperçu

Formulaire de connexion/inscription avec transitions fluides, validation client-side complète et design professionnel.

## Fonctionnalités

- **Basculement animé** Login ↔ Register (slide CSS)
- **Validation en temps réel** avec messages d'erreur accessibles
- **Indicateur de force du mot de passe**
- **Afficher/masquer le mot de passe**
- **Loader sur le bouton** pendant la soumission
- **Toast notifications** (succès / erreur)
- **Design mode sombre** automatique (préférence OS)
- **Totalement responsive** : mobile, tablette, desktop
- **Accessibilité** : labels ARIA, focus visible, `role="alert"`
- **Prêt pour un backend** PHP / Node / autre (via fetch API)

## Structure

```
authflow/
├── index.html              ← Page principale
├── assets/
│   ├── css/
│   │   └── style.css       ← CSS avec variables + responsive
│   ├── js/
│   │   └── main.js         ← JS modulaire + validation
│   └── img/                ← Images / favicon
├── auth/                   ← Backend PHP (à créer)
│   ├── login.php
│   ├── register.php
│   └── forgot-password.php
├── legal/                  ← Pages légales (à créer)
│   ├── terms.html
│   └── privacy.html
├── .gitignore
└── README.md
```

## Démarrage rapide

```bash
# Cloner le projet
git clone https://github.com/votre-user/authflow.git
cd authflow

# Ouvrir dans un navigateur (aucune dépendance nécessaire)
open index.html
# ou avec un serveur local :
npx serve .
```

## Connecter un backend

Dans `assets/js/main.js`, remplacer la fonction `callAPI()` :

```js
async function callAPI(endpoint, data) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    },
    body: JSON.stringify(data)
  });
  return res.json();
}
```

## Stack technique

| Technologie | Rôle |
|---|---|
| HTML5 sémantique | Structure & accessibilité |
| CSS3 (Variables, Grid, Flexbox) | Design & animations |
| JavaScript ES2020+ | Logique & validation |
| Boxicons | Icônes légères |
| Google Fonts (Poppins) | Typographie |

## Licence

MIT — libre d'utilisation pour vos projets.