/**
 * Interface strings (buttons, labels, aria text). Personal copy lives in
 * `content/profile.yaml`; posts and projects are MDX. `{name}` placeholders are
 * filled with `format()`. `pt.ts` must have exactly the same keys (type-checked).
 */
import { contactForm } from "./contact-form.en";
import { diagrams } from "./diagrams.en";
import { travel } from "./travel.en";

export const en = {
  nav: { label: "Main", home: "Home", about: "About", work: "Projects", blog: "Blog", travel: "Travel" },
  topBar: {
    localTime: "Local time in {location}: {time}",
    commandButtonTitle: "Search the site (Ctrl K / ⌘K)",
    menu: "Menu",
    more: "Settings and links",
    search: "Search the site",
  },
  social: { github: "GitHub", linkedin: "LinkedIn", email: "Email" },
  theme: {
    label: "Theme",
    names: { system: "System", light: "Light", dark: "Dark" },
    toggle: "Theme: {theme}. Switch to {next}",
    use: "Theme: {theme}",
  },
  language: {
    label: "Language",
    /** Language names in this dictionary's language (the switcher shows each in its own). */
    names: { en: "English", pt: "Portuguese" },
    switchTo: "Switch to {language}",
    /** On a post or project with no translation yet, shown in the language it is written in. */
    untranslated: "Not translated yet: in {language}",
  },
  home: {
    viewWork: "View projects",
    aboutMe: "About me",
    /** The link at the bottom of the first screen, down to the projects. */
    seeMore: "Featured project",
    moreProjects: "More projects",
    allProjects: "All projects",
    latestPosts: "Latest from the blog",
    allPosts: "All posts",
    /** Beside the signature: over the time left on 31 December, then handwritten on 1 January (letters: ui/signature/cursive.ts). */
    newYear: { until: "{year} in", happy: "Happy {year}" },
  },
  blog: {
    filterLabel: "Filter by topic",
    allTags: "All",
    moreTopics: "More topics",
    fewerTopics: "Fewer topics",
    noPostsForTag: "No posts on this topic yet.",
    back: "Back to blog",
    onThisPage: "On this page",
    related: "Related",
    morePosts: "More posts",
    previousPost: "Previous post",
    nextPost: "Next post",
    updated: "Updated",
    draft: "Draft",
    readingTime: "{minutes} min read",
    feedTitle: "{name} · Blog",
    /** A post's downloadable PDF (the paper it is based on). */
    pdf: { view: "View PDF", download: "Download", size: "PDF · {size}", language: "in {language}" },
  },
  work: {
    back: "Back to projects",
    caseStudy: "Case study",
    explore: "View project",
    moreProjects: "More projects",
    previousProject: "Previous project",
    nextProject: "Next project",
    writeUp: "Read the write-up",
    writeUpTitled: "Read the write-up: {title}",
    source: "Source on GitHub",
    gallery: "{title} gallery",
  },
  about: {
    sections: {
      introduction: "Who I am",
      studies: "Education",
      activities: "Activities",
      focus: "What I can do",
      contact: "Contact",
    },
    /** The end of an ongoing CV entry: "2023 – Present". */
    present: "Present",
    /** The main action under the name: down to the contact section. */
    getInTouch: "Get in touch",
    languages: "Languages",
    contact: "Contact",
    travel: "Off the clock: the places I've travelled to",
  },
  travel,
  contactForm,
  /** The on-demand map (travel). */
  map: {
    loading: "Loading the map…",
    unavailable: "The map could not be loaded. The places are listed below.",
    show: "Show map",
    showNote: "Loads about 460 KB, plus tiles from OpenFreeMap",
    /** A place name on the page: a button that opens it on the map. */
    showPlace: "Show {place} on the map",
    /** List and popup status: "3 trips · since 2019". */
    since: "{visits} · since {year}",
    /** The same with a single visit: "1 trip · 2025". */
    once: "{visits} · {year}",
    /** The strip under the map that draws a trip, and the button beside each trip. */
    routes: { label: "Routes", all: "All", hint: "Pick a trip to see it on the map.", show: "See the route" },
    /** MapLibre's own control labels and gesture hints. */
    controls: {
      title: "Map",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      close: "Close",
      attribution: "Show or hide credits",
      ctrlScroll: "Use Ctrl + scroll to zoom the map",
      cmdScroll: "Use ⌘ + scroll to zoom the map",
      twoFingers: "Use two fingers to move the map",
    },
  },
  gallery: {
    showSlide: "Show slide {index} of {count}",
    previous: "Previous slide",
    next: "Next slide",
    slide: "{index} of {count}: {alt}",
  },
  media: {
    expand: "Expand {label}",
    image: "image",
    diagram: "diagram",
    zoomIn: "Zoom in to 1.5×",
    zoomOut: "Zoom out to 1×",
    close: "Close",
    diagramError: "Couldn't render diagram: {message}",
    headingAnchor: "Link to this section",
  },
  diagrams,
  code: { copy: "Copy code", copied: "Copied", copiedStatus: "Code copied to clipboard" },
  command: {
    dialog: "Search",
    placeholder: "Projects, posts, topics…",
    close: "Close",
    keys: { move: "move", open: "open" },
    noResults: "No results for “{query}”.",
    tryTopic: "Try one of these topics:",
    results: { one: "result", other: "results" },
    loading: "Loading…",
    loadError: "Couldn't load the list. Close and open again to retry.",
    listbox: "Results",
    groups: { pages: "Pages", projects: "Projects", blog: "Blog", contact: "Contact", language: "Language", theme: "Theme" },
    copyEmail: "Copy email address",
    emailCopied: "Email address copied",
  },
  backToTop: "Back to top",
  signature: "Signature: {name}",
  og: { portfolio: "Portfolio", blog: "Blog", work: "Projects · Case study", postAlt: "Blog post by {name}", projectAlt: "Project case study by {name}" },
  status: {
    notFound: {
      metaTitle: "Page not found",
      title: "This page doesn't exist.",
      description: "The link may be broken, or the page may have moved. The rest of the site is still here.",
    },
    error: {
      code: "Error",
      title: "Something went wrong.",
      description: "This page failed to load. Trying again usually helps.",
      globalDescription: "The site failed to load. Trying again usually helps.",
      reference: "Reference: {digest}.",
      retry: "Try again",
    },
    home: "Back to home",
  },
};

/** The shape every locale's dictionary must match. */
export type Dictionary = typeof en;
