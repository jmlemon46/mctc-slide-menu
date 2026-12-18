// MCTC accessibility fixes for markup made by Divi and other plugins, which can't be fixed in their settings.
// Each fix runs on the page as loaded and again on anything added later (e.g. search results).
(() => {
  'use strict';

  // Ajax Search Pro draws its icons as unlabeled SVGs, which checkers report as missing alternative text.
  // They're decorative (their buttons have their own labels), so hide them from screen readers.
  const ASP_AREAS = '.asp_w, .asp_r, .asp_s, .asp_sb, .asp_hidden_data, .asp_data_container';
  function hideAspIcons(root) {
    find(root, 'svg').forEach(svg => {
      if (svg.hasAttribute('aria-hidden') || svg.hasAttribute('aria-label') || svg.hasAttribute('aria-labelledby') || svg.querySelector('title')) return;
      if (!svg.closest(ASP_AREAS)) return;
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
    });
  }

  // Divi's Video module with an image overlay adds an empty play link (<a class="et_pb_video_play" href="#">),
  // which checkers report as an empty link. Label it with the video's title and mark it as a button.
  function labelVideoPlayButtons(root) {
    find(root, '.et_pb_video_play').forEach(play => {
      if (play.hasAttribute('aria-label') || play.textContent.trim()) return;
      const title = play.closest('.et_pb_video')?.querySelector('iframe[title], video[title]')?.getAttribute('title')?.trim();
      play.setAttribute('aria-label', title ? `Play video: ${title}` : 'Play video');
      play.setAttribute('role', 'button');
    });
  }
  // Buttons also respond to Space; Enter already works because it's a link.
  document.addEventListener('keydown', event => {
    if (event.key !== ' ' || !(event.target instanceof Element)) return;
    const play = event.target.closest('.et_pb_video_play[role="button"]');
    if (!play) return;
    event.preventDefault(); // Space would otherwise scroll the page.
    play.click();
  });

  // Divi's Toggle and Accordion modules use a plain <h3 class="et_pb_toggle_title"> as the control, which the
  // keyboard can't reach. Put a real <button> inside the heading (it stays a heading for screen readers) and
  // report open/closed with aria-expanded. Divi's own click handler on the title still does the opening.
  let toggleCount = 0;
  function makeTogglesKeyboardUsable(root) {
    find(root, '.et_pb_toggle_title').forEach(title => {
      if (title.querySelector('.mctc-toggle-button')) return;
      const toggle = title.closest('.et_pb_toggle');
      const content = toggle?.querySelector(':scope > .et_pb_toggle_content');
      if (!toggle || !content) return;
      if (!content.id) content.id = `mctc-toggle-content-${++toggleCount}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mctc-toggle-button';
      button.setAttribute('aria-controls', content.id);
      button.append(...title.childNodes);
      title.append(button);
      syncToggle(toggle);
      // Divi switches et_pb_toggle_open / et_pb_toggle_close when its slide animation ends.
      new MutationObserver(() => syncToggle(toggle)).observe(toggle, { attributes: true, attributeFilter: ['class'] });
    });
  }
  function syncToggle(toggle) {
    const button = toggle.querySelector(':scope > .et_pb_toggle_title > .mctc-toggle-button');
    const expanded = String(toggle.classList.contains('et_pb_toggle_open'));
    if (button && button.getAttribute('aria-expanded') !== expanded) button.setAttribute('aria-expanded', expanded);
  }

  // Divi pages have no <main> landmark. Mark the main content area as one so screen readers can jump to it,
  // and let it take focus from the skip link (added by mctc-slide-menu.php, or below if the theme skipped it).
  function addMainLandmark() {
    if (document.querySelector('main, [role="main"]')) return;
    const main = document.getElementById('main-content') || document.getElementById('et-main-area');
    if (!main) return;
    main.setAttribute('role', 'main');
    main.setAttribute('tabindex', '-1');
    let skip = document.querySelector('.mctc-skip-link');
    if (!skip) {
      skip = document.createElement('a');
      skip.className = 'mctc-skip-link';
      skip.textContent = 'Skip to main content';
      document.body.prepend(skip);
    }
    skip.href = `#${main.id}`;
  }

  // Divi's Social Media Follow icons are links with no text a screen reader reads (only an aria-hidden "Follow").
  // Name each one from its network class, e.g. "Mountwest on Facebook (opens in a new tab)".
  const NETWORK_NAMES = {
    facebook: 'Facebook', twitter: 'X (Twitter)', x: 'X', instagram: 'Instagram', linkedin: 'LinkedIn',
    youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest', flickr: 'Flickr', vimeo: 'Vimeo',
    tumblr: 'Tumblr', snapchat: 'Snapchat', threads: 'Threads', bluesky: 'Bluesky', rss: 'RSS feed',
  };
  function labelSocialIcons(root) {
    find(root, '.et_pb_social_network_link').forEach(item => {
      const link = item.querySelector('a.icon');
      if (!link || link.hasAttribute('aria-label')) return;
      const network = Array.from(item.classList).find(name => name.startsWith('et-social-'))?.slice('et-social-'.length);
      if (!network) return;
      const name = NETWORK_NAMES[network] || network.charAt(0).toUpperCase() + network.slice(1);
      const newTab = link.target === '_blank' ? ' (opens in a new tab)' : '';
      link.setAttribute('aria-label', `Mountwest on ${name}${newTab}`);
    });
  }

  // Section sidebar menus (Divi Library "Sidebar Menu - ..." components: a Group with class mctc-sidebar-nav that
  // loops a WordPress menu into Link modules). Divi doesn't mark the link to the page you're on, so set
  // aria-current="page" on it (screen readers say "current page"; the Sidebar Menu Link preset styles it), and
  // say so when a link opens in a new tab.
  const samePath = href => {
    try {
      const url = new URL(href, location.href);
      const trim = path => path.replace(/\/+$/, '') || '/';
      return url.origin === location.origin && trim(url.pathname) === trim(location.pathname);
    } catch (e) {
      return false;
    }
  };
  function markSidebarMenus(root) {
    find(root, '.mctc-sidebar-nav a[href]').forEach(link => {
      if (samePath(link.href)) link.setAttribute('aria-current', 'page');
      if (link.target === '_blank' && !link.querySelector('.mctc-new-tab')) {
        const note = document.createElement('span');
        note.className = 'mctc-new-tab';
        note.textContent = ' (opens in a new tab)';
        (link.querySelector('.et_pb_link_text') || link).append(note);
      }
    });
  }

  // Divi's Menu module opens dropdowns only on mouse hover, so Tab skips every submenu link in the header.
  // Add a small button beside each parent link (over Divi's arrow, so nothing looks different) that opens and
  // closes its submenu, with aria-expanded. Escape closes it and returns focus to the button; so does moving
  // focus or clicking outside it. The parent link itself still goes to its page.
  let submenuCount = 0;
  function makeHeaderDropdownsKeyboardUsable(root) {
    find(root, '.et-menu-nav > ul.et-menu li.menu-item-has-children').forEach(item => {
      const link = item.querySelector(':scope > a');
      const submenu = item.querySelector(':scope > ul.sub-menu');
      if (!link || !submenu || item.querySelector(':scope > .mctc-submenu-toggle')) return;
      if (!submenu.id) submenu.id = `mctc-submenu-${++submenuCount}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mctc-submenu-toggle';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', submenu.id);
      button.setAttribute('aria-label', `${link.textContent.trim()} submenu`);
      link.after(button);
      item.classList.add('mctc-has-toggle');
      button.addEventListener('click', () => setSubmenu(item, button.getAttribute('aria-expanded') !== 'true'));
      item.addEventListener('focusout', event => {
        if (!item.contains(event.relatedTarget)) setSubmenu(item, false);
      });
      item.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !item.classList.contains('mctc-submenu-open')) return;
        event.stopPropagation(); // Close only the innermost open submenu.
        setSubmenu(item, false);
        button.focus();
      });
    });
  }
  function setSubmenu(item, open) {
    const button = item.querySelector(':scope > .mctc-submenu-toggle');
    if (!button) return;
    if (open) {
      // Only one dropdown at a time among siblings.
      item.parentElement.querySelectorAll(':scope > .mctc-submenu-open').forEach(other => {
        if (other !== item) setSubmenu(other, false);
      });
    }
    item.classList.toggle('mctc-submenu-open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  document.addEventListener('click', event => {
    document.querySelectorAll('.et-menu-nav .mctc-submenu-open').forEach(item => {
      if (!item.contains(event.target)) setSubmenu(item, false);
    });
  });

  // Divi builds the phone menu by copying the header menu, so every menu id appears twice, and the copy
  // also gets the dropdown buttons above, which do nothing there (Divi's phone menu has its own).
  // Remove the copied buttons and the repeated ids from the copy.
  function cleanPhoneMenuCopy(root) {
    const menus = root.closest?.('.et_mobile_menu') ? [root.closest('.et_mobile_menu')] : find(root, '.et_mobile_menu');
    menus.forEach(menu => {
      menu.querySelectorAll('.mctc-submenu-toggle').forEach(button => button.remove());
      menu.querySelectorAll('.mctc-has-toggle, .mctc-submenu-open').forEach(item => item.classList.remove('mctc-has-toggle', 'mctc-submenu-open'));
      menu.querySelectorAll('[id]').forEach(el => {
        const same = document.querySelectorAll(`[id="${CSS.escape(el.id)}"]`);
        if (Array.from(same).some(other => other !== el && !menu.contains(other))) el.removeAttribute('id');
      });
    });
  }

  // Embedded frames need a title for screen readers. The footer's accreditation seal (Yoshki) has none.
  function titleFrames(root) {
    find(root, 'iframe[src*="yoshki.com"]:not([title])').forEach(frame => frame.setAttribute('title', 'HLC accreditation seal'));
  }


  // Wide tables sit in boxes that scroll sideways on phones (e.g. the Paying for College cost table). A box like that
  // can't be scrolled with the keyboard unless it can take focus, so make it focusable and name it as a region.
  // Checked again on resize, since a box only scrolls on narrow screens.
  const SCROLL_SELECTOR = '.et-l--post div, .et-l--post figure';
  function makeScrollBoxesFocusable(root) {
    find(root, SCROLL_SELECTOR).forEach(box => {
      if (!box.querySelector('table')) return;
      const style = getComputedStyle(box);
      if (!/(auto|scroll)/.test(style.overflowX)) return;
      const scrolls = box.scrollWidth > box.clientWidth + 1;
      if (scrolls && !box.hasAttribute('tabindex')) {
        box.setAttribute('tabindex', '0');
        box.dataset.mctcScrollBox = 'true';
        if (!box.hasAttribute('role')) box.setAttribute('role', 'region');
        if (!box.hasAttribute('aria-label') && !box.hasAttribute('aria-labelledby')) {
          // Name it after the table's caption, or the heading right before it.
          const heading = box.previousElementSibling?.matches('h2, h3, h4, h5, h6') ? box.previousElementSibling : null;
          const name = box.querySelector('caption')?.textContent.trim() || heading?.textContent.trim() || 'Table';
          box.setAttribute('aria-label', `${name} (scrolls sideways)`);
        }
      } else if (!scrolls && box.dataset.mctcScrollBox) {
        // Wide screen now: nothing to scroll, so take it back out of the Tab order.
        box.removeAttribute('tabindex');
        box.removeAttribute('role');
        box.removeAttribute('aria-label');
        delete box.dataset.mctcScrollBox;
      }
    });
  }
  // Left and Right arrows scroll the focused box (some browsers only do this for boxes they made focusable).
  document.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || !(event.target instanceof Element)) return;
    if (!event.target.dataset.mctcScrollBox || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.target.scrollBy({ left: event.key === 'ArrowRight' ? 60 : -60 });
  });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => makeScrollBoxesFocusable(document.body), 200);
  });

  // Divi's Slider module draws its arrows and dots as empty-looking links (href="#", text "Previous", "1", "2"...).
  // Name them, mark them as buttons, say which dot is the current slide, and let Space press them.
  // Divi adds the controls only when a slider first scrolls into view, so this also runs on those added controls.
  function labelSliderControls(root) {
    const sliders = find(root, '.et_pb_slider');
    const owner = root.closest?.('.et_pb_slider');
    if (owner && !sliders.includes(owner)) sliders.push(owner);
    sliders.forEach(slider => {
      slider.querySelectorAll('.et-pb-arrow-prev, .et-pb-arrow-next').forEach(arrow => {
        if (arrow.dataset.mctcLabeled) return;
        arrow.dataset.mctcLabeled = 'true';
        arrow.setAttribute('role', 'button');
        arrow.setAttribute('aria-label', arrow.classList.contains('et-pb-arrow-prev') ? 'Previous slide' : 'Next slide');
      });
      const dots = Array.from(slider.querySelectorAll('.et-pb-controllers a'));
      dots.forEach((dot, i) => {
        if (dot.dataset.mctcLabeled) return;
        dot.dataset.mctcLabeled = 'true';
        dot.setAttribute('role', 'button');
        dot.setAttribute('aria-label', `Show slide ${i + 1} of ${dots.length}`);
        const sync = () => dot.setAttribute('aria-pressed', String(dot.classList.contains('et-pb-active-control')));
        sync();
        new MutationObserver(sync).observe(dot, { attributes: true, attributeFilter: ['class'] });
      });
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key !== ' ' || !(event.target instanceof Element)) return;
    const control = event.target.closest('.et_pb_slider a[role="button"]');
    if (!control) return;
    event.preventDefault();
    control.click();
  });

  // The footer's floating "What Can I Study?" button (and any other fixed or sticky box) can cover the link that has
  // keyboard focus near the bottom of the screen. Scroll just enough that the focused item shows above it.
  document.addEventListener('focusin', event => {
    const target = event.target;
    if (!(target instanceof Element) || target.closest('dialog, #wpadminbar') || !target.matches(':focus-visible')) return;
    // Check once the browser has scrolled the item into view, and again a moment later in case it scrolled late.
    requestAnimationFrame(() => liftAboveFixedBoxes(target));
    setTimeout(() => liftAboveFixedBoxes(target), 150);
  });
  function liftAboveFixedBoxes(target) {
    if (document.activeElement !== target) return;
    const r = target.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1);
    let lift = 0;
    for (const y of [r.top + 1, r.top + r.height / 2, r.bottom - 1]) {
      if (y < 0 || y >= innerHeight) continue;
      const hit = document.elementFromPoint(x, y);
      if (!hit || target.contains(hit) || hit.contains(target)) continue;
      let el = hit;
      while (el && el !== document.body) {
        const pos = getComputedStyle(el).position;
        if (pos === 'fixed' || pos === 'sticky') {
          const cover = el.getBoundingClientRect();
          if (cover.top > innerHeight / 2) lift = Math.max(lift, r.bottom - cover.top + 12);
          break;
        }
        el = el.parentElement;
      }
    }
    if (lift > 0) window.scrollBy({ top: lift, behavior: 'instant' });
  }

  const fixes = [hideAspIcons, labelVideoPlayButtons, makeTogglesKeyboardUsable, labelSocialIcons, markSidebarMenus, makeHeaderDropdownsKeyboardUsable, cleanPhoneMenuCopy, titleFrames,
    makeScrollBoxesFocusable, labelSliderControls];

  // root itself plus its descendants that match the selector.
  function find(root, selector) {
    const found = Array.from(root.querySelectorAll?.(selector) || []);
    if (root.matches?.(selector)) found.unshift(root);
    return found;
  }

  function init() {
    addMainLandmark();
    fixes.forEach(fix => fix(document.body));
    new MutationObserver(mutations => {
      mutations.forEach(mutation => mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) fixes.forEach(fix => fix(node));
      }));
    }).observe(document.body, { childList: true, subtree: true });
    // Fonts and images change widths after load, so check the scrolling table boxes again then.
    window.addEventListener('load', () => makeScrollBoxesFocusable(document.body));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
