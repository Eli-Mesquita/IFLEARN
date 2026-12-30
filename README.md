# IFlearn

Projeto de mestrado (ProfEPT, IFCE campus Fortaleza), por Elielson Mesquita.

Plain HTML, CSS and JavaScript, with no build step.

## Where things are

| What | Where |
| --- | --- |
| Home page | `Index.html` (loads everything from `app/`) |
| Grammar, vocabulary, songs, PDF list | `app/js/content.js` |
| Video quizzes | `app/js/quizzes.js` |
| Stories | `app/js/stories.js` |
| Text pages | `app/js/pages.js` |
| Logins and settings | `app/js/config.js` |
| Previous home page | `inicio-antigo.html` |
| Original books, songs, games, quizzes, surveys | the other `.html` files, with `images/`, `audio/`, `downloads/` |

The new site links to the original pages, so keep them. Do not change an activity's `id` once students have used it: their points are saved under it.

Do not add a separate `index.html`. On Windows and Mac it would overwrite `Index.html`. The deploy workflow makes the lowercase copy that GitHub Pages needs, and `vercel.json` does the same job on Vercel.

## Try it on your computer

Run `python3 -m http.server` in this folder and open http://localhost:8000/Index.html. Opening the file by double-click does not work, because browsers block modules that way.

Without setup, the site runs in **demo mode**: accounts and points stay in one browser, and a teacher cannot see students on other devices.

## Turn on real accounts (about 15 minutes, free Firebase plan)

1. Go to https://console.firebase.google.com and create a project.
2. **Authentication** > Get started > enable **Email/Password**.
3. **Firestore Database** > Create database > production mode.
4. In Firestore's **Rules** tab, paste everything from `firestore.rules` and publish. Do not skip this: the rules are what keep student data private.
5. In Firestore's **Data** tab, create collection `config`, document ID `teacher`, with a text field `code` holding a secret word. Teachers type it once when signing up. Share it only with teachers.
6. **Project settings** > Your apps > Web (`</>`). Copy the `firebaseConfig` values into `app/js/config.js`:

   ```js
   firebase: { apiKey: '...', authDomain: '...', projectId: '...', appId: '...' },
   ```
   These values are meant to be public. The rules protect the data.
7. **Authentication** > Settings > Authorized domains: add your site's domain, for example `eli-mesquita.github.io`.

## Good to know

- Points are calculated in the student's browser. Students cannot see or change anyone else's data, but a technical student could alter their own points. Do not use points as an official grade.
- External activities (books, H5P) are marked as finished by the student, because other sites do not report scores.
- Student names and emails are personal data. Check your school's rules (LGPD), especially for minors.

## Tests

`tests/firebase.test.mjs` checks accounts and security rules with the Firebase emulators. `tests/ui.test.cjs` clicks through the site. The command for each is at the top of the file.
