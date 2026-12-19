import { LayoutTemplate } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './semantic.md?raw';

export const semantic: Skill = {
  id: 'html-semantic',
  name: 'Page structure',
  summary: 'Organize a page with header, nav, main, section and footer.',
  icon: LayoutTemplate,
  badge: 'Architect',
  requires: ['html-links', 'html-lists'],
  lesson,
  challenges: [
    {
      id: 'html-semantic-1',
      title: 'Header and navigation',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'Give the page a proper header:',
        '',
        '- wrap the `<h1>` in a `<header>`',
        '- inside the header, below the `<h1>`, add a `<nav>` with three links: **Home** (`#home`), **Menu** (`#menu`) and **Visit** (`#visit`)',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
      ` } },
      solution: { html: d`
        <header>
          <h1>Copper Kettle Café</h1>
          <nav>
            <a href="#home">Home</a>
            <a href="#menu">Menu</a>
            <a href="#visit">Visit</a>
          </nav>
        </header>
      ` },
      tests: [
        {
          name: 'The <h1> is inside a <header>',
          run: (t) => {
            const header = t.need('header', 'Add a `<header>` element around the `<h1>`.');
            t.assert(header.querySelector('h1'), 'Move the `<h1>` inside the `<header>`.');
          },
        },
        {
          name: 'A <nav> is inside the header',
          run: (t) => {
            t.need('nav', 'Add a `<nav>` element for the links.');
            t.assert(t.$('header nav'), 'Put the `<nav>` inside the `<header>`, after the `<h1>`.');
          },
        },
        {
          name: 'The nav links go to #home, #menu and #visit',
          run: (t) => {
            const hrefs = t.$$('nav a').map((a) => (a.getAttribute('href') || '').trim());
            for (const h of ['#home', '#menu', '#visit'])
              t.assert(hrefs.includes(h), 'Add a link inside the `<nav>` with `href="' + h + '"`.');
          },
        },
      ],
      hints: [
        'Put `<header>` above the `<h1>` and `</header>` after everything that belongs in it.',
        'The nav is `<nav>` containing three `<a href="#…">` links. It goes inside the header, below the `<h1>`.',
      ],
      explain: 'You could also put the links inside a `<ul>` within the `<nav>` — many sites do, since navigation is a list of links. Both are valid.',
    },
    {
      id: 'html-semantic-2',
      title: 'Main content and footer',
      kind: 'build',
      runner: 'page',
      previewHeight: 300,
      prompt: md(
        'Below the header, add:',
        '',
        '- a `<main>` containing two `<section>` elements, each starting with an `<h2>` (for example **Menu** and **Visit**)',
        '- a `<footer>` after `<main>` with a short line of text',
      ),
      files: { html: { starter: d`
        <header>
          <h1>Copper Kettle Café</h1>
          <nav>
            <a href="#menu">Menu</a>
            <a href="#visit">Visit</a>
          </nav>
        </header>
      ` } },
      solution: { html: d`
        <header>
          <h1>Copper Kettle Café</h1>
          <nav>
            <a href="#menu">Menu</a>
            <a href="#visit">Visit</a>
          </nav>
        </header>
        <main>
          <section id="menu">
            <h2>Menu</h2>
            <p>Espresso, lattes and seasonal specials.</p>
          </section>
          <section id="visit">
            <h2>Visit</h2>
            <p>12 Harbor Street, open daily.</p>
          </section>
        </main>
        <footer>
          <p>© Copper Kettle Café</p>
        </footer>
      ` },
      tests: [
        {
          name: 'Exactly one <main>',
          run: (t) => {
            const n = t.$$('main').length;
            t.assert(n === 1, n === 0 ? 'Add a `<main>` element below the header.' : 'There should be only one `<main>` per page. You have ' + n + '.');
          },
        },
        {
          name: '<main> holds at least two <section>s',
          run: (t) => {
            const n = t.$$('main section').length;
            t.assert(n >= 2, 'Put two `<section>` elements inside `<main>`. Found ' + n + '.');
          },
        },
        {
          name: 'Each section starts with an <h2>',
          run: (t) => {
            t.$$('main section').forEach((s, i) => {
              const first = s.firstElementChild;
              t.assert(first && first.tagName === 'H2', 'Section ' + (i + 1) + ' should begin with an `<h2>` heading.');
            });
          },
        },
        {
          name: 'A <footer> comes after <main>',
          run: (t) => {
            const footer = t.need('footer', 'Add a `<footer>` at the bottom.');
            const main = t.need('main');
            t.assert(!main.contains(footer), 'The footer is inside `<main>`. Move it after the closing `</main>` tag.');
            t.assert(main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING, 'Place the `<footer>` after `<main>`.');
            t.assert(t.text(footer).length > 0, 'Add some text to the footer, like a copyright line.');
          },
        },
      ],
      hints: [
        'Structure: `<main>` → two `<section>`s → each with an `<h2>` and a `<p>`.',
        'Close `</main>` before you start the `<footer>`.',
      ],
    },
    {
      id: 'html-semantic-3',
      title: 'Replace the div soup',
      kind: 'debug',
      runner: 'page',
      previewHeight: 280,
      prompt: md(
        'This page was built only with `<div>`s, so a screen reader can\'t tell the header from the footer.',
        '',
        'Replace every `<div>` with the right semantic element — `header`, `nav`, `main`, `article` and `footer`. The class names tell you what each one is. Keep all the content.',
      ),
      files: { html: { starter: d`
        <div class="header">
          <h1>Copper Kettle Café</h1>
          <div class="nav">
            <a href="#news">News</a>
            <a href="#visit">Visit</a>
          </div>
        </div>
        <div class="main">
          <div class="article">
            <h2>New: maple oat latte</h2>
            <p>Our fall special is back for the season.</p>
          </div>
        </div>
        <div class="footer">
          <p>© Copper Kettle Café</p>
        </div>
      ` } },
      solution: { html: d`
        <header>
          <h1>Copper Kettle Café</h1>
          <nav>
            <a href="#news">News</a>
            <a href="#visit">Visit</a>
          </nav>
        </header>
        <main>
          <article>
            <h2>New: maple oat latte</h2>
            <p>Our fall special is back for the season.</p>
          </article>
        </main>
        <footer>
          <p>© Copper Kettle Café</p>
        </footer>
      ` },
      tests: [
        {
          name: 'No <div>s left',
          run: (t) => {
            const n = t.$$('div').length;
            t.assert(n === 0, n + ' `<div>` element(s) are left. Replace each one — remember to change the closing tag too.');
          },
        },
        {
          name: 'Uses <header> around the <h1>',
          run: (t) => {
            t.assert(t.$('header h1'), 'Turn the header div into `<header>` (keeping the `<h1>` inside).');
          },
        },
        {
          name: 'Uses <nav> for the links',
          run: (t) => {
            t.assert(t.$$('nav a').length >= 2, 'Turn the nav div into `<nav>` with both links inside.');
          },
        },
        {
          name: 'The post is an <article> inside <main>',
          run: (t) => {
            t.need('main', 'Turn the main div into `<main>`.');
            const art = t.need('main article', 'The news post should be an `<article>` inside `<main>`.');
            t.assert(/maple/i.test(t.text(art)), 'Keep the post content inside the `<article>`.');
          },
        },
        {
          name: 'Uses <footer>',
          run: (t) => {
            t.need('footer', 'Turn the footer div into `<footer>`.');
          },
        },
      ],
      hints: [
        'Change both the opening and closing tag of each div: `<div class="header">` becomes `<header>` and its `</div>` becomes `</header>`.',
        'Work from the outside in. Match each closing `</div>` to its opening tag by its indentation.',
      ],
      explain: '`<article>` fits the news post because it makes sense on its own — you could share it without the rest of the page.',
    },
  ],
};
