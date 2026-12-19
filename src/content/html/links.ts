import { Link } from 'lucide-react';
import type { Skill } from '../../types';
import { d, md } from '../helpers';
import lesson from './links.md?raw';

export const links: Skill = {
  id: 'html-links',
  name: 'Links & images',
  summary: 'Connect pages with links and add pictures with useful alt text.',
  icon: Link,
  badge: 'Trailblazer',
  requires: ['html-elements'],
  lesson,
  challenges: [
    {
      id: 'html-links-1',
      title: 'Link to the menu',
      kind: 'build',
      runner: 'page',
      prompt: md('Turn the text **See our menu** into a link that goes to `menu.html`.', '', 'Keep the text inside the paragraph.'),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
        <p>See our menu</p>
      ` } },
      solution: { html: d`
        <h1>Copper Kettle Café</h1>
        <p><a href="menu.html">See our menu</a></p>
      ` },
      tests: [
        {
          name: 'Has a link (<a>)',
          run: (t) => {
            t.need('a', 'There is no link yet. Wrap the text in `<a href="…">` and `</a>`.');
          },
        },
        {
          name: 'The link goes to menu.html',
          run: (t) => {
            const a = t.need('a', 'Add the `<a>` element first.');
            const href = a.getAttribute('href');
            t.assert(href !== null, 'Your link has no destination. Add `href="menu.html"` inside the opening `<a>` tag.');
            t.assert((href || '').trim().replace(/^\.\//, '') === 'menu.html', 'Your link goes to "' + href + '". It should go to `menu.html`.');
          },
        },
        {
          name: 'The link text is “See our menu”',
          run: (t) => {
            const a = t.need('a', 'Add the `<a>` element first.');
            t.assert(/see our menu/i.test(t.text(a)), 'The clickable text should be **See our menu**. Right now it is "' + t.text(a) + '".');
          },
        },
      ],
      hints: [
        'A link is `<a href="where-to-go">clickable text</a>`.',
        'Put `<a href="menu.html">` before *See* and `</a>` after *menu*, inside the `<p>`.',
      ],
      explain: 'The `href` is a relative URL, so the browser looks for `menu.html` in the same folder as the current page.',
    },
    {
      id: 'html-links-2',
      title: 'Add a photo',
      kind: 'build',
      runner: 'page',
      previewHeight: 300,
      prompt: md(
        'Show the café\'s signature drink. Add an image below the paragraph:',
        '',
        '- use `img/latte.svg` as the source',
        '- write alt text that describes the picture for someone who can\'t see it',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
        <p>Our signature drink:</p>
      ` } },
      solution: { html: d`
        <h1>Copper Kettle Café</h1>
        <p>Our signature drink:</p>
        <img src="img/latte.svg" alt="A latte in a white cup with a leaf drawn in the foam">
      ` },
      tests: [
        {
          name: 'Has an <img> element',
          run: (t) => {
            t.need('img', 'Add an `<img>` element. It needs a `src` and an `alt` attribute.');
          },
        },
        {
          name: 'The image source is img/latte.svg',
          run: (t) => {
            const src = (t.need('img').getAttribute('src') || '').trim();
            t.assert(src, 'Your image has no `src`. Add `src="img/latte.svg"`.');
            t.assert(/(^|\/)img\/latte\.svg$/.test(src), 'The `src` is "' + src + '". Use `img/latte.svg`.');
          },
        },
        {
          name: 'Has descriptive alt text',
          run: (t) => {
            const img = t.need('img');
            const alt = img.getAttribute('alt');
            t.assert(alt !== null, 'Add an `alt` attribute that describes the picture.');
            const a = (alt || '').trim().toLowerCase();
            t.assert(a.length >= 8, 'The alt text "' + alt + '" is too short to be useful. Describe the picture in a few words.');
            t.assert(!/^(image|img|picture|photo|latte\.svg)$/.test(a), '"' + alt + '" doesn\'t describe anything. Say what the picture shows.');
            t.assert(!/^(an? )?(image|picture|photo) of/.test(a), 'Skip "image of…" — screen readers already say it is an image. Start with what it shows.');
          },
        },
        {
          name: 'No closing </img> tag',
          run: (t) => {
            t.assert(!/<\/img\s*>/i.test(t.code.html || ''), '`<img>` is a void element, so it never has a closing tag. Remove `</img>`.');
          },
        },
      ],
      hints: [
        'An image is a single tag with attributes: `<img src="…" alt="…">`.',
        'For the alt text, imagine describing the photo over the phone. What would you say?',
      ],
      explain: 'Without `alt`, a screen reader may read out the file name, which is useless. Good alt text gives everyone the same information.',
    },
    {
      id: 'html-links-3',
      title: 'Contact links',
      kind: 'build',
      runner: 'page',
      prompt: md(
        'Add a paragraph with two links:',
        '',
        '1. **Instagram**, linking to `https://instagram.com/copperkettle`, opening in a new tab',
        '2. **Email us**, linking to the email address `hello@copperkettle.cafe`',
      ),
      files: { html: { starter: d`
        <h1>Copper Kettle Café</h1>
        <h2>Say hello</h2>
      ` } },
      solution: { html: d`
        <h1>Copper Kettle Café</h1>
        <h2>Say hello</h2>
        <p>
          <a href="https://instagram.com/copperkettle" target="_blank">Instagram</a>
          ·
          <a href="mailto:hello@copperkettle.cafe">Email us</a>
        </p>
      ` },
      tests: [
        {
          name: 'Has a link to the Instagram page',
          run: (t) => {
            const a: any = t.$$('a').find((x) => /instagram\.com\/copperkettle/i.test(x.getAttribute('href') || ''));
            t.assert(a, 'Add a link whose `href` is `https://instagram.com/copperkettle`.');
            t.assert(/^https?:\/\//i.test(a.getAttribute('href') || ''), 'Links to other websites need the full address starting with `https://`.');
          },
        },
        {
          name: 'The Instagram link opens in a new tab',
          run: (t) => {
            const a: any = t.$$('a').find((x) => /instagram/i.test(x.getAttribute('href') || ''));
            t.assert(a, 'Add the Instagram link first.');
            t.assert(a.getAttribute('target') === '_blank', 'Add `target="_blank"` to the Instagram link so it opens in a new tab.');
          },
        },
        {
          name: 'Has an email link using mailto:',
          run: (t) => {
            const a: any = t.$$('a').find((x) => /hello@copperkettle\.cafe/i.test(x.getAttribute('href') || ''));
            t.assert(a, 'Add a link to `hello@copperkettle.cafe`.');
            t.assert(/^mailto:/i.test((a.getAttribute('href') || '').trim()), 'Email links start with `mailto:`, like `href="mailto:hello@copperkettle.cafe"`.');
            t.assert(/email/i.test(t.text(a)), 'The email link text should say **Email us**.');
          },
        },
        {
          name: 'Both links are in the same paragraph',
          run: (t) => {
            const as = t.$$('a');
            t.assert(as.length >= 2, 'You need two links.');
            const p = as[0].closest('p');
            t.assert(p && as.every((a) => a.closest('p') === p), 'Put both links inside one `<p>`.');
          },
        },
      ],
      hints: [
        'Write a `<p>` with two `<a>` elements inside it.',
        'Links to other sites use the full URL: `href="https://instagram.com/copperkettle"`. Add `target="_blank"` in the same opening tag.',
        'An email link looks like `<a href="mailto:hello@copperkettle.cafe">Email us</a>`.',
      ],
      explain: '`mailto:` links open the visitor\'s email app. Attributes can go in any order inside the opening tag.',
    },
  ],
};
