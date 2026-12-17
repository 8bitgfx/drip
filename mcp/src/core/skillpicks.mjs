// Which of Emil Kowalski's skills (vendored in skills/, MIT) fit a request. drip_start names one or two of them, so the
// agent reads what the job needs and nothing else. Every one is readable with drip_guide <name>.

/** Emil's skills: the folders under skills/ that came from github.com/emilkowalski/skills. */
export const EMIL_SKILLS = [
  "animate", "animate-expo", "animation-performance", "animation-vocabulary", "apple-design", "ask-emil", "ask-sonner", "break-ui", "choreograph",
  "emil-design-eng", "find-animation-opportunities", "fix-layout-shift", "gestures", "improve-animations", "interrupt-ui", "learn-taste", "mobile-native",
  "pick-ui-library", "prototype", "remove-animations", "review-animations", "write-swift",
];

/** Leonxlnx's film skill (github.com/Leonxlnx/cinetic, MIT): its own guides, Python scripts and review pages. Never picked for UI work. */
export const CINETIC = "cinetic-studio";

/** Everything under skills/ kept as its author wrote it. */
export const VENDORED_SKILLS = [...EMIL_SKILLS, CINETIC];

// Most specific first: the first two that match win.
const PICKS = [
  ["write-swift", /\b(swift|swiftui|xcode)\b/i, "modern Swift"],
  ["animate-expo", /\b(react native|expo|reanimated)\b/i, "motion in React Native"],
  ["fix-layout-shift", /\b(layout shifts?|cls|jump(s|ing|y)?|shift(s|ing)?|flicker(s|ing)?|reflow)\b/i, "stop things moving when content arrives"],
  ["remove-animations", /\b(remove|less|fewer|too (many|much)) (the )?(animations?|motion)\b/i, "take out motion that isn't earning its place"],
  ["review-animations", /\breview\b.{0,20}\b(animations?|motion)\b/i, "a strict motion review"],
  ["animation-performance", /\b(jank(y)?|laggy|stutter(s|ing)?|choppy|drop(s|ping)? frames|fps)\b/i, "find why motion drops frames"],
  ["interrupt-ui", /\binterrupt(s|ible|ed)?\b/i, "motion that can be reversed halfway"],
  ["gestures", /\b(drag(s|ging|gable)?|swipe(s|able)?|gestures?|drawers?|bottom sheets?|pull to refresh)\b/i, "things the finger moves"],
  ["ask-sonner", /\b(toasts?|sonner)\b/i, "toasts"],
  ["choreograph", /\b(stagger(ed)?|sequence|choreograph\w*|multi-?step|onboarding|hero entrance)\b/i, "several things moving as one"],
  ["animate", /\b(animat\w+|motion|transitions?|smooth(er|ly)?|springs?)\b/i, "what to animate, and with which values"],
  ["break-ui", /\b(edge cases?|overflow(s|ing)?|long (names?|text)|truncat\w+|break (it|the ui))\b/i, "worst-case content"],
  ["prototype", /\b(variants?|variations|a few (options|versions)|explore|compare (designs|versions))\b/i, "several real versions to flip through"],
  ["pick-ui-library", /\b(which|what|pick a|choose a) (\w+ )?(library|package)\b/i, "a library for the job"],
  ["mobile-native", /\b(mobile web|pwa|on (a |my )?phones?|feel native|installed app)\b/i, "a web app that feels installed"],
  ["apple-design", /\b(apple|ios|macos|cupertino|hig)\b/i, "Apple's principles, for the web"],
];

/** Up to `max` skills for the request: [{ name, why }]. Empty when nothing clearly fits. */
export function skillPicks(text, max = 2) {
  return PICKS.filter(([, re]) => re.test(String(text || ""))).slice(0, max).map(([name, , why]) => ({ name, why }));
}
