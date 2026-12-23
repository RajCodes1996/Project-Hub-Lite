# 92 · Portfolio Template
**Skills:** responsive layout, CSS variables and themes, IntersectionObserver, CSS animations, form validation, accessibility.
**Level:** Advanced UI tools · **Files:** `index.html`, `style.css`, `app.js`, `config.js`

## What is it?
A complete personal portfolio website. It has a hero with a typing effect, an about section with animated numbers, skill bars, filterable project cards, a timeline and a contact form. It works on phones and desktops, and has a dark and a light theme.

## How it is helpful
- **A website of your own:** change the text in `config.js` and you have a real portfolio to share with teachers, friends and employers. Nothing else needs to be edited.
- **Shows the skills recruiters look for:** layout, responsive design, animation, forms and accessibility, all in one project.
- **Reusable ideas:** scroll animations, theme switching and form validation are used on almost every modern website.
- **Good habits:** keyboard support, a "skip to content" link, labels on every field, and a design that respects the user's reduced-motion setting.

## How it works
1. **Content is separate from the page:** `config.js` holds your name, roles, skills, projects and timeline as plain objects and arrays. `build()` in `app.js` loops over them and creates the HTML. To add a project, add one line to the `projects` array.
2. **Responsive layout:** CSS Grid with `repeat(auto-fill, minmax(...))` makes the cards fit any width. At 820px and below, two-column sections become one column and the menu becomes a hamburger button.
3. **Themes:** all colours are CSS variables. `data-theme="light"` on `<html>` swaps them. A tiny script in `<head>` sets the theme before the page paints, which prevents a dark-to-light flash. The first choice follows the computer's setting (`prefers-color-scheme`), and your later choice is saved in `localStorage`.
4. **Scroll reveal:** an `IntersectionObserver` watches the elements with the class `rv`. When one enters the screen it gets the class `in`, and a CSS transition fades it up. This is much lighter than listening to every scroll event.
5. **Animated numbers and skill bars:** the same observer starts a count-up (using `requestAnimationFrame` and an ease-out curve) and the CSS variable `--w` makes each skill bar grow to its width.
6. **Active menu link (scroll spy):** a second observer looks at a thin band in the middle of the screen and highlights the menu link of the section inside it.
7. **Typing effect:** a `setTimeout` loop adds one letter at a time, waits, deletes, and moves to the next role.
8. **Project filter:** the buttons are made from the unique categories. Clicking one sets `hidden` on cards of other categories.
9. **Form validation:**
   - Each field has a rule function that returns an error message, or an empty text when it is valid.
   - Errors show on blur and update while typing. On submit, the first invalid field gets focus.
   - Errors use `aria-live` and `aria-invalid`, so screen readers announce them.
   - The form does not send data to a server. When it is valid, a success screen offers a `mailto:` link with the message already filled in.
10. **Safety:** all text is added with `textContent`, and `safeUrl()` only allows `http`, `https` and `mailto` links.
11. **Accessibility and motion:** with "reduce motion" turned on in the computer's settings, the animations are switched off and the content is visible immediately.

## Build it in 5 steps
1. **Structure and theme:** the sections in HTML, CSS variables, the dark and light themes.
2. **Layout:** the navigation bar, the hero, grids for cards, and the mobile menu.
3. **Data-driven content:** `config.js` and the `build()` function.
4. **Scroll effects:** reveal, count-up, skill bars, scroll spy, progress bar and the back-to-top button.
5. **Contact form and polish:** validation, the success screen, accessibility, reduced motion.

## Challenges
- Add a "Certificates" section from a new array in `config.js`
- Add a language switch (English / Hindi) with two sets of text
- Connect the form to a free service such as Formspree to really send messages
- Add your own photo and real links, then publish it free on GitHub Pages or Vercel
