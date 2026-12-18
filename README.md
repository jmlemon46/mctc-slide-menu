# MCTC Site Tools

A WordPress plugin with Mountwest's site features: the slide-in hamburger menu, the header search drop-down, and accessibility fixes for Divi and Ajax Search Pro. It shows as **MCTC Site Tools** on the Plugins screen; its folder and this repository are still named `mctc-slide-menu`, and should stay that way so updates keep working.

## Install
1. Use `mctc-slide-menu.zip` from the repository root. To rebuild it after editing, run `./build-zip.sh` there.
2. In WordPress, go to **Plugins → Add New Plugin → Upload Plugin**, upload the zip, install, and activate. If an older copy is installed, choose **Replace current with uploaded**. You only need the zip once: after that the plugin updates itself from GitHub (see **Updates**).
3. Set up your menus under **Appearance → Menus**. Indent items under their parent to create submenus.
4. In **Divi → Theme Builder**, edit your global header. Add a **Text module**, switch its editor to Text mode, and paste the shortcode below. Keep this module visible on desktop, tablet, and phone. If the Text module adds stray `<p>` or `<br>` tags around the button, use a **Code module** instead.

```text
[mctc_menu desktop="Desktop Hamburger Nav"]
```

The desktop menu holds the extra links for the flyout. On mobile, the drawer automatically shows your header's main menu (`Desktop Main Nav`: About, Students, Academics, Jump Start, Apply Now…) followed by the desktop flyout menu, so you only maintain each menu once. To use a completely separate mobile menu instead, add `mobile="Your Mobile Menu"`.

This plugin only adds the hamburger and drawer: in your existing Divi Menu module, go to **Advanced → Visibility** and disable it on Phone and Tablet. Keep the new hamburger module enabled on all devices.

These are classic WordPress menus. If Appearance → Menus is missing, open `/wp-admin/nav-menus.php` on your site.

## Updates
The plugin checks `main` on [github.com/jmlemon46/mctc-slide-menu](https://github.com/jmlemon46/mctc-slide-menu) using [Plugin Update Checker](https://github.com/YahnisElsts/plugin-update-checker) (in `lib/`).

1. Edit the plugin and raise `Version:` at the top of `mctc-slide-menu.php` (for example 1.1.0 → 1.1.1). Pushes that don't raise the version never reach the site.
2. Push to GitHub.
3. WordPress shows **Update available** on the Plugins page. It checks about every 12 hours; click **Check for updates** under the plugin to check now. On the Plugins page, click **Enable auto-updates** for this plugin to have WordPress install updates on its own.
4. Clear the SiteGround cache after an update.

**Private repository:** WordPress needs a token to read it. On GitHub, go to **Settings → Developer settings → Fine-grained tokens**, create a token for only this repository with **Contents: Read-only**, and add it to `wp-config.php` (above "That's all, stop editing!"):

```php
define( 'MCTC_MENU_GITHUB_TOKEN', 'github_pat_...' );
```

A public repository needs no token.

## Options
Menu names, slugs, and numeric IDs are accepted. Numeric IDs are the least ambiguous, and they keep working if you rename a menu.

| Attribute | Default | Purpose |
|---|---|---|
| `desktop` | (required) | Menu shown above 980px |
| `mobile` | (none) | A separate menu shown at 980px and below. When set, it's used on its own and `main` is ignored |
| `main` | `Desktop Main Nav` | Without `mobile`, mobile shows this menu first, then the `desktop` menu. If it doesn't exist, mobile shows just the desktop menu (admins see a notice) |
| `layout` | `columns` | Desktop layout: `columns` or `accordion` |
| `label` | `Open navigation menu` | Hamburger's screen-reader label |
| `class` | (none) | Your own class(es), added to both the hamburger wrapper and the drawer |

```text
[mctc_menu desktop="Desktop Hamburger Nav"]                                   ← mobile = Desktop Main Nav + Desktop Hamburger Nav
[mctc_menu desktop="Desktop Hamburger Nav" mobile="Desktop Mobile Nav"]      ← mobile = Desktop Mobile Nav only
[mctc_menu desktop="Desktop Hamburger Nav" main="Header Links"]              ← mobile = Header Links + Desktop Hamburger Nav
[mctc_menu desktop="42" layout="columns" class="header-menu"]
```

A page that's in both combined menus appears twice on mobile, so keep each link in just one of them.

## Customizing styles
Put your CSS in **Divi → Theme Options → Custom CSS** or your child theme's `style.css`. Everything the plugin styles uses `.mctc-` classes, so your changes can't spill into the rest of the site as long as your selectors start with `.mctc-` too.

> The drawer is moved to the end of the page when it loads, so it is **not** inside your Divi header or module. Style it with `.mctc-dialog` (or `.mctc-dialog.your-class`), never `.et_pb_text .mctc-dialog` or similar.

### 1. Variables (easiest, no specificity worries)
Set these on `.mctc-dialog` / `.mctc-trigger`, on your own `class`, or on `:root`. Anything you don't set falls back to the MCTC palette.

```css
.mctc-dialog {
  --mctc-menu-width: 900px;          /* desktop drawer width */
  --mctc-menu-heading: #004167;      /* main-page link color */
}
```

| Variable | Default | Controls |
|---|---|---|
| `--mctc-menu-trigger-bg` / `-trigger-color` | navy / white | Hamburger button |
| `--mctc-menu-trigger-hover-bg` / `-trigger-hover-color` | blue / white | Hamburger hover |
| `--mctc-menu-width` | `min(840px, 88vw)` | Drawer width on desktop |
| `--mctc-menu-width-mobile` | `min(460px, 86vw)` | Drawer width at 980px and below |
| `--mctc-menu-bg` | white | Drawer background |
| `--mctc-menu-accent` / `-accent-size` | blue / `7px` | Bar across the top of the drawer (`0` hides it) |
| `--mctc-menu-backdrop` | dark navy at 60% | Overlay behind the drawer |
| `--mctc-menu-speed` | `260ms` | Slide speed |
| `--mctc-menu-font` | inherited | Font family |
| `--mctc-menu-heading` / `-heading-size` / `-heading-weight` | blue / `18px` / `750` | Main-page links |
| `--mctc-menu-link` / `-link-size` / `-link-weight` | navy / `16px` / `450` | Sub-page links (and the X icon) |
| `--mctc-menu-hover` | forest | Link hover color |
| `--mctc-menu-current` | forest | Link to the page you're on |
| `--mctc-menu-divider` | `#dbe7ef` | Border around the X button |
| `--mctc-menu-button-bg` | mist | X and arrow button background |
| `--mctc-menu-button-hover-bg` / `-button-hover-color` | navy / white | X and arrow hover |
| `--mctc-menu-focus` | blue | Keyboard focus outline |
| `--mctc-menu-columns` / `-column-min` | `3` / `200px` | Desktop columns layout |

### 2. Classes
| Class | Element |
|---|---|
| `.mctc-trigger` | Hamburger button (`[aria-expanded="true"]` while open) |
| `.mctc-dialog` | The whole drawer, including the overlay (`.is-open` while open) |
| `.mctc-panel` | The white sliding panel |
| `.mctc-panel-top` / `.mctc-close` | Row holding the X / the X button |
| `.mctc-scroll` | Scrolling area holding the links |
| `.mctc-desktop` / `.mctc-mobile` | The desktop and mobile menus |
| `.mctc-item` / `.mctc-item--top` | Every menu item / main-page items only |
| `.mctc-depth-0`, `.mctc-depth-1`, … | Menu items by nesting level |
| `.mctc-link` / `.mctc-link--top` | Every link / main-page links only |
| `.mctc-link[aria-current="page"]` | Link to the current page |
| `.mctc-submenu` | A list of sub pages |
| `.mctc-row` / `.mctc-expand` | A link plus its arrow button / the arrow button |

WordPress's own classes are kept too, including `menu-item-123` and any **CSS Classes** you add to an item in Appearance → Menus (turn that field on under Screen Options).

### 3. Winning over the plugin's rules
The plugin's rules are at most three classes deep. If your rule doesn't take effect, start it with `body`:

```css
body .mctc-dialog .mctc-link--top { text-transform: uppercase; letter-spacing: .04em; }
body .mctc-dialog.header-menu .mctc-link:hover { text-decoration: none; }
```

## Header search
The plugin also turns a Divi header section into a drop-down search bar. It needs no shortcode, just two names in the header template:

- Give the magnifying-glass **Icon module** the CSS class `search-icon` (Advanced → CSS ID & Classes).
- Give the **section** holding the Ajax Search Pro form the CSS ID `header-search-section`. Place it directly below the main header section.

On the live site the section is hidden until the icon is clicked. Then it fades and slides down over the page (it doesn't push the page down), and the cursor goes into the search box. It closes when you click the icon again, press Escape, click outside it, or open the hamburger menu. Clicks in Ajax Search Pro's results don't close it. The icon works as a keyboard button (Tab to it, then Enter or Space). The section stays visible in the Divi Visual Builder so you can edit it.

Files: `assets/css/header-search.css` and `assets/js/header-search.js`. The open state is `#header-search-section.is-open`.

## Accessibility fixes
`assets/js/a11y-fixes.js` (with `assets/css/a11y.css`) fixes markup from other plugins that their settings can't fix. It also handles anything added to the page later, such as search results.

- **Ajax Search Pro icons** (magnifier, settings, close, and icons in results) are marked decorative, so checkers don't report missing alternative text.
- **Divi Toggle and Accordion modules**: Divi's toggle titles can't be reached by keyboard. A button is placed inside each title heading (so it's still a heading for screen readers) and works with Tab, Enter and Space. It reports open or closed with `aria-expanded`, points to its content with `aria-controls`, and shows a blue focus outline. Divi still does the opening and closing, so presets and animations are unchanged. Style the button with `.mctc-toggle-button`.
- **Skip link and main landmark**: every page starts with a "Skip to main content" link that appears when it gets keyboard focus. It jumps to Divi's `#main-content`, which is marked as the page's main landmark. Styles are in `assets/css/a11y.css`.
- **Divi Social Media Follow icons** get a screen-reader name from their network, such as "Mountwest on Facebook (opens in a new tab)". A name set in Divi (an `aria-label` in the network's Attributes) is kept.
- **Section sidebar menus**: in any Divi Group with the class `mctc-sidebar-nav` (the "Sidebar Menu - ..." components in the Divi Library), the link to the page you're on gets `aria-current="page"`, so screen readers say "current page" and the Sidebar Menu Link preset can highlight it. Links that open in a new tab get a hidden "(opens in a new tab)" note.
- **Header dropdown menus**: Divi's Menu module opens submenus only on mouse hover, so Tab skipped every submenu link. A small button sits over Divi's arrow beside each parent link (the menu looks the same). Tab to it and press Enter or Space to open the submenu, then Tab through its links; Escape, clicking elsewhere or tabbing away closes it. It reports open or closed with `aria-expanded` and is labeled "<Item> submenu". Style it with `.mctc-submenu-toggle`.
- **Underlined body links**: links inside page text (Text, Toggle, Tabs, Blurb, Person and Testimonial text) are underlined, so they don't rely on color alone (WCAG 1.4.1). The underline thickens on hover and keyboard focus. Menus, sidebar menu links, breadcrumbs, buttons, linked headings, and the header and footer aren't changed.
- **Visible keyboard focus**: the theme removes the focus outline from header, breadcrumb and footer links. Anything without its own focus style gets a 3px navy ring (white in the blue footer) when reached with the keyboard.
- **Phone menu copy**: Divi builds the phone menu by copying the header menu, which repeats every menu id and copies the dropdown buttons (which do nothing there). The copy loses the repeated ids and the extra buttons.
- **Footer accreditation seal**: the Yoshki seal iframe gets the title "HLC accreditation seal".
- **Divi Video module play button**: with an image overlay, Divi adds an empty play link that checkers report as an empty link. It's labeled "Play video: " plus the video's title (from the YouTube embed) and works as a button, including the Space key.
- **Menu arrows**: the header dropdown arrows are an icon-font letter that screen readers read as part of the link ("About 3"). The letter gets empty alternative text, so the links read "About", "Students"... A dropdown opened with its keyboard button also shows at once, so the next Tab reaches its first link.
- **Header fit on laptops**: between 981px and 1320px the menu ran into the logo. The logo and menu spacing are tightened there.
- **Scrolling tables**: a table box that scrolls sideways on phones (e.g. the Paying for College budget table) becomes focusable, so the keyboard can scroll it with the arrow keys. It's named after the heading before it, e.g. "Financial Aid Budgets for 2026-27 (scrolls sideways)".
- **Focus not hidden**: when the footer's floating "What Can I Study?" button (or any other fixed box at the bottom of the screen) would cover the item that has keyboard focus, the page scrolls just enough to show it. That button also gets a two-color focus ring, so it shows on white pages and the blue footer.
- **Divi Slider controls**: the arrows and dots are named ("Previous slide", "Show slide 2 of 9"), work as buttons with Space, and the current dot reports `aria-pressed`. Dots get a larger click area without looking different.

## Behavior and design
- **Desktop (`columns`)**: a right-hand drawer up to 840px wide showing the whole menu as a sitemap. Each main page is a blue heading with its sub pages listed beneath, flowing into up to three columns. Nothing needs to be clicked open.
- **Desktop (`accordion`)**: a single column of collapsible sections, like mobile.
- **Mobile**: one column of collapsible sections in a drawer up to 460px wide; the area to the left can be tapped to close. Mobile is 980px and below.
- The drawer has no title or footer bar, just the X in the top-right corner above the links.
- Collapsible sections start closed, except for the current page's ancestors. Every parent item should be a real page: clicking its name goes to that page, and the arrow button beside it expands its sub pages.
- Close with the X, outside click/tap, or Escape. The page behind is locked while the drawer is open and is always unlocked however the drawer closes. Keyboard focus stays inside the drawer and returns to the hamburger afterward.
- Your CSS color variables are used with fallback values. Typography inherits from your theme. No external fonts, libraries, or network requests.
- Reduced-motion preferences are respected. With JavaScript disabled, the mobile menu appears as a plain list on mobile only.
- Supports multiple shortcode instances. Uses WordPress's standard menu renderer, so current-page markers and link targets are preserved.
- CSS and JS are versioned by file modification time, so edits show up without clearing browser caches. Caching/optimization plugins may still need their cache cleared.

## Testing
This package hasn't been run inside WordPress yet. Check on a staging site with your theme, caching/optimization plugins, and real menu content, in particular that Divi's sticky header doesn't jump when the drawer opens and closes. It requires a modern browser with native `<dialog>` support.

If you change the 980px breakpoint, change it in **both** `assets/menu.css` and `assets/menu.js` and align your header's own visibility settings.

Implementation references: [WordPress shortcodes](https://developer.wordpress.org/reference/functions/add_shortcode/) and [WordPress menu rendering](https://developer.wordpress.org/reference/functions/wp_nav_menu/).

## Divi and child themes
No child-theme edits are necessary; keeping this as a plugin means it survives theme changes. The drawer is moved to the end of the page to avoid header clipping and uses native dialog layering. Test on the published front end after leaving the Visual Builder. If you use custom Divi 5 breakpoints, align this plugin's breakpoint with your header settings. The default 980px boundary matches [Divi's standard desktop/tablet visibility](https://help.elegantthemes.com/en/articles/8671664-using-divi-visibility-options).
