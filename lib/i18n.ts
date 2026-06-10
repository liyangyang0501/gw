// Lightweight i18n for Noctua. No external lib — a typed dict + a React context.
// When we grow beyond EN/ZH we can migrate to next-intl without touching component code.

export type Locale = "en" | "zh";

export const LOCALES: Locale[] = ["en", "zh"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  zh: "中",
};

type Dict = {
  // Landing
  "landing.kicker": string;
  "landing.h1.line1": string;
  "landing.h1.line2": string;
  "landing.h1.line3": string;
  "landing.intro": string;
  "landing.cta": string;
  "landing.free": string;
  "landing.letter.label": string;
  "landing.letter.p1.lead": string; // first letter (drop cap)
  "landing.letter.p1.rest": string;
  "landing.letter.p2": string;
  "landing.letter.sig": string;
  "landing.tonight.label": string;
  "landing.tonight.attr": string;
  "landing.footer": string;
  // Tiny cue under the hero CTA, fades on scroll
  "landing.scroll_hint": string;
  "footer.privacy": string;
  "footer.terms": string;
  // Compose
  "compose.kicker": string;
  "compose.h1.line1": string;
  "compose.h1.line2": string;
  "compose.intro": string;
  "compose.placeholder": string;
  "compose.borrow": string;
  "compose.example.1": string;
  "compose.example.2": string;
  "compose.example.3": string;
  "compose.cta": string;
  "compose.ppp": string;
  // Shuffling
  "shuffling.text": string;
  // Reading
  "reading.asked": string;
  "reading.luna": string;
  "reading.error.network": string;
  "reading.error.interrupted": string;
  "reading.followup.label": string;
  "reading.followup.placeholder": string;
  "reading.followup.send": string;
  "reading.followup.end": string;
  "reading.followup.chat": string;
  "reading.retell.notice": string;
  "reading.retell.cta": string;
  // Shown when a reading hit max_tokens and was paused mid-thought
  "reading.continue.cta": string;
  "reading.continue.streaming": string;
  // Chat surface (free-form companion)
  "chat.title": string;
  "chat.gate.title": string;
  "chat.gate.desc": string;
  "chat.gate.cta": string;
  "chat.input.placeholder": string;
  "chat.send": string;
  "chat.opening.loading": string;
  "chat.signin.required": string;
  "chat.error.generic": string;
  "chat.back": string;
  "chat.clear": string;
  "chat.clear.confirm": string;
  // Strip at the top of /chat that recalls the latest reading's spread
  "chat.spread.label": string; // "from your last reading"
  "chat.spread.collapse": string; // "hide"
  "chat.spread.expand": string; // "show"
  // Quota counters (shown above input boxes)
  "quota.reading.remaining": string; // "今晚 · 剩 {n}/3"
  "quota.reading.last": string;      // "最后一次。认真想。"
  "quota.chat.remaining": string;    // "今晚 · {n}/30"
  // Quota exhausted modal
  "quota.exhausted.reading.title": string;
  "quota.exhausted.chat.title": string;
  "quota.exhausted.body": string;
  "quota.exhausted.later": string;
  "quota.exhausted.unlock": string;
  // Pro waitlist modal
  "waitlist.title": string;
  "waitlist.desc": string;
  "waitlist.email.placeholder": string;
  "waitlist.submit": string;
  "waitlist.submitting": string;
  "waitlist.submitted": string;
  "waitlist.error": string;
  // Pro upgrade
  "pro.badge": string;
  "pro.upgrade.cta": string;
  "pro.upgrade.body": string;
  "pro.upgrade.loading": string;
  "pro.upgrade.error": string;
  "pro.manage": string;
  // Pricing page
  "pricing.kicker": string;
  "pricing.title": string;
  "pricing.subtitle": string;
  "pricing.cta.signin": string;
  "pricing.free.kicker": string;
  "pricing.free.name": string;
  "pricing.free.price_suffix": string;
  "pricing.free.tagline": string;
  "pricing.free.feat.readings": string;
  "pricing.free.feat.chats": string;
  "pricing.free.feat.daily": string;
  "pricing.free.feat.saved": string;
  "pricing.free.footer": string;
  "pricing.pro.kicker": string;
  "pricing.pro.name": string;
  "pricing.pro.price_suffix": string;
  "pricing.pro.tagline": string;
  "pricing.pro.feat.readings": string;
  "pricing.pro.feat.chats": string;
  "pricing.pro.feat.kai": string;
  "pricing.pro.feat.cancel": string;
  "pricing.faq.title": string;
  "pricing.faq.renew.q": string;
  "pricing.faq.renew.a": string;
  "pricing.faq.cancel.q": string;
  "pricing.faq.cancel.a": string;
  "pricing.faq.data.q": string;
  "pricing.faq.data.a": string;
  "pricing.faq.charge.q": string;
  "pricing.faq.charge.a": string;
  "pricing.legal.stripe": string;
  "pricing.legal.privacy": string;
  // Positions
  "pos.past": string;
  "pos.present": string;
  "pos.future": string;
  "pos.reversed": string;
  // Card quotes (tonight's card) — keyed by card id
  "quote.fool": string;
  "quote.magician": string;
  "quote.high_priestess": string;
  "quote.empress": string;
  "quote.emperor": string;
  "quote.hierophant": string;
  "quote.lovers": string;
  "quote.chariot": string;
  "quote.strength": string;
  "quote.hermit": string;
  "quote.wheel": string;
  "quote.justice": string;
  "quote.hanged": string;
  "quote.death": string;
  "quote.temperance": string;
  "quote.devil": string;
  "quote.tower": string;
  "quote.star": string;
  "quote.moon": string;
  "quote.sun": string;
  "quote.judgement": string;
  "quote.world": string;
  "quote.default": string;
  // Auth / header user menu
  "header.signin": string;
  "header.readings": string;
  "header.account": string;
  "header.signout": string;
  "auth.signin.title": string;
  "auth.signin.desc": string;
  "auth.signin.email_placeholder": string;
  "auth.signin.password_placeholder": string;
  "auth.signin.cta": string;
  "auth.signin.submitting": string;
  "auth.signin.forgot": string;
  "auth.signin.switch_to_register": string;
  "auth.signin.error.invalid": string;
  "auth.signin.error.unverified": string;
  "auth.signin.error.generic": string;
  "auth.signin.back": string;
  "auth.register.title": string;
  "auth.register.desc": string;
  "auth.register.password_hint": string;
  "auth.register.cta": string;
  "auth.register.submitting": string;
  "auth.register.switch_to_signin": string;
  "auth.register.sent.title": string;
  "auth.register.sent.desc": string;
  "auth.register.error.taken": string;
  "auth.register.error.weak": string;
  "auth.register.error.generic": string;
  "auth.forgot.title": string;
  "auth.forgot.desc": string;
  "auth.forgot.cta": string;
  "auth.forgot.sent.title": string;
  "auth.forgot.sent.desc": string;
  "auth.forgot.back_to_signin": string;
  "auth.reset.title": string;
  "auth.reset.desc": string;
  "auth.reset.cta": string;
  "auth.reset.submitting": string;
  "auth.reset.done.title": string;
  "auth.reset.done.desc": string;
  "auth.reset.done.cta": string;
  "auth.reset.error": string;
  "auth.callback.processing": string;
  "auth.callback.error": string;
  // Add-to-home-screen install prompt
  "install.title": string;
  "install.desc": string;
  "install.android.cta": string;
  "install.ios.step1": string;
  "install.ios.step2": string;
  "install.ios.step3": string;
  "install.dismiss": string;
  "install.later": string;
  // Readings (history) pages
  "readings.title": string;
  "readings.subtitle": string;
  "readings.empty.title": string;
  "readings.empty.cta": string;
  "readings.detail.back": string;
  "readings.detail.continue": string;
  // Section heading shown above the follow-up transcript on the detail page
  "readings.detail.followup": string;
  // Daily card page
  "daily.kicker": string;
  "daily.title": string;
  "daily.empty.title": string;
  "daily.empty.desc": string;
  "daily.cta": string;
  "daily.fallback.notice": string;
  // Push toggle (on /daily)
  "push.label": string;
  "push.enable": string;
  "push.enabled": string;
  "push.turn_off": string;
  "push.denied.hint": string;
  "push.unsupported": string;
  "push.ios.needs_install": string;
  "push.working": string;
  "push.error.generic": string;
  // Share sheet
  "share.button": string;
  "share.title": string;
  "share.desc": string;
  "share.download": string;
  "share.native": string;
  "share.close": string;
  "share.loading": string;
  "share.error": string;
  "share.native.title": string;
  "share.native.text": string;
  "share.og.kicker": string; // small label at the top of the PNG
  "share.og.asked": string; // small label above the original question on the share PNG
  "share.copy_link": string;
  "share.copied": string;
  "share.page.cta": string;
  "share.page.cta_body": string;
  // Readers (Luna + Kai character intro on landing)
  "readers.section.label": string;
  "readers.section.heading": string;
  "readers.luna.name": string;
  "readers.luna.tagline": string;
  "readers.luna.bio": string;
  "readers.luna.status": string; // "Reading tonight"
  "readers.luna.cta": string; // "Sit with Luna"
  "readers.kai.name": string;
  "readers.kai.tagline": string;
  "readers.kai.teaser.label": string;
  "readers.kai.teaser.body": string;
  "readers.kai.status": string; // "The seat is being warmed"
  "readers.kai.cta_disabled": string; // "Soon"
  "readers.house_note": string; // "First one's on the house"
  "readers.drawer.label": string;
  "readers.drawer.close": string;
  // Journal (readings list + detail) — page chrome, filters, side rail
  "journal.kicker": string;
  "journal.count.label": string;
  "journal.filter.search.placeholder": string;
  "journal.filter.time.label": string;
  "journal.filter.time.all": string;
  "journal.filter.time.7d": string;
  "journal.filter.time.30d": string;
  "journal.filter.empty": string;
  "journal.rail.reader": string;
  "journal.rail.stay": string;
  "journal.rail.note.title": string; // "\n"-separated lines
  "journal.rail.note.empty": string;
  // App-shell sidebar (desktop nav rail) + quota stat cards
  "sidebar.nav.home": string;
  "sidebar.nav.table": string;
  "sidebar.nav.chat": string;
  "sidebar.nav.journal": string;
  "sidebar.nav.readers": string;
  "sidebar.nav.pricing": string;
  "sidebar.new_reading": string;
  "sidebar.quota.title": string;
  "sidebar.quota.used": string;
  "sidebar.quota.resets": string; // "{n}" = whole hours until UTC midnight
  "sidebar.motto": string;
  // Metadata
  "meta.title": string;
  "meta.description": string;
};

const EN: Dict = {
  "landing.kicker": "tarot, after dark",
  "landing.h1.line1": "Three cards.",
  "landing.h1.line2": "One question.",
  "landing.h1.line3": "Right now.",
  "landing.intro": "For the question you keep coming back to.",
  "landing.cta": "Begin your reading",
  "landing.free": "first one's on the house",
  "landing.letter.label": "a note from luna",
  "landing.letter.p1.lead": "T",
  "landing.letter.p1.rest":
    "ell me what's sitting with you tonight. One sentence is enough — you don't have to polish it.",
  "landing.letter.p2":
    "I pull three cards and tell you what they say. No mysticism.",
  "landing.letter.sig": "— Luna",
  "landing.tonight.label": "Luna's card",
  "landing.tonight.attr": "Drawn at midnight, Edinburgh",
  "landing.footer": "noctua · tarot after dark",
  "landing.scroll_hint": "scroll to step inside",
  "footer.privacy": "privacy",
  "footer.terms": "terms",

  "compose.kicker": "a new reading",
  "compose.h1.line1": "What's on your mind",
  "compose.h1.line2": "tonight?",
  "compose.intro":
    "Write freely. One sentence is plenty. Luna won't rush. She won't judge.",
  "compose.placeholder":
    "Anywhere is fine to start. Even a half-formed thought counts.",
  "compose.borrow": "or borrow one",
  "compose.example.1": "I'm stuck between two choices and neither feels right.",
  "compose.example.2": "Something's off but I can't put it into words.",
  "compose.example.3": "I keep going back to someone I said I wouldn't.",
  "compose.cta": "Draw three cards",
  "compose.ppp": "past · present · future",

  "shuffling.text": "Luna is pulling your cards…",

  "reading.asked": "you asked",
  "reading.luna": "Luna",
  "reading.error.network":
    "Couldn't reach Luna just now. Try again in a minute.",
  "reading.error.interrupted":
    "The reading got cut off. Refresh and try again when you're ready.",
  "reading.followup.label": "ask her more",
  "reading.followup.placeholder":
    "Something you want to go back to?",
  "reading.followup.send": "Send",
  "reading.followup.end": "end the reading ↓",
  "reading.followup.chat": "stay with Luna →",
  "reading.retell.notice": "this reading is in chinese.",
  "reading.retell.cta": "have luna tell it in english →",
  "reading.continue.cta": "let luna keep going →",
  "reading.continue.streaming": "luna is picking it back up…",

  "pos.past": "past",
  "pos.present": "present",
  "pos.future": "future",
  "pos.reversed": "reversed",

  "quote.fool":
    "The foolish part is what starts anything. The careful part only finishes what the foolish part began.",
  "quote.magician":
    "Everything you need is already on the table in front of you. You just haven't touched any of it yet.",
  "quote.high_priestess":
    "What you're trying to figure out doesn't get clearer the harder you think. It comes in the quiet.",
  "quote.empress":
    "Soft isn't the opposite of strong. Sometimes it's what strong looks like when it stops performing.",
  "quote.emperor":
    "A good structure isn't a cage. It's what lets the soft parts exist without falling apart.",
  "quote.hierophant":
    "Some old rules were handed down for a reason. Some weren't. The work is telling which is which.",
  "quote.lovers":
    "A real choice isn't between two things. It's between who you are and who you're becoming.",
  "quote.chariot":
    "Two forces can pull in opposite directions and still get you where you're going. You just have to hold both reins.",
  "quote.strength":
    "The strongest move isn't the loudest one. It's the one that refuses to become what's hurting you.",
  "quote.hermit":
    "The lamp isn't to find the road. It's to trust your own steps on it.",
  "quote.wheel":
    "You can't stop the turn. You can choose what you're holding when it comes back around.",
  "quote.justice":
    "Fair doesn't mean equal. It means everyone carries what they actually agreed to carry.",
  "quote.hanged":
    "The view is different because you're upside-down. Let it stay that way a minute.",
  "quote.death":
    "Nothing you love is being taken. Only what you'd outgrown.",
  "quote.temperance":
    "Don't pour hot into cold all at once. Let them meet slowly. That's the whole trick.",
  "quote.devil":
    "The chain isn't locked. You just haven't looked down at your own wrist yet.",
  "quote.tower":
    "What's falling apart was already hollow. This isn't the ending — it's the honest part.",
  "quote.star":
    "When you're tired of looking for proof, remember you've made it through worse without any.",
  "quote.moon":
    "Not everything that feels off is a warning. Some of it is your body telling you it's finally safe to notice.",
  "quote.sun":
    "Joy doesn't arrive because things got easier. It arrives because you stopped pretending you weren't allowed to have it.",
  "quote.judgement":
    "The call isn't asking you to become someone new. It's asking you to admit who you've quietly already become.",
  "quote.world":
    "You already know. You're just waiting for permission to act like you do.",
  "quote.default": "Let the cards speak. You'll recognize the voice.",

  "header.signin": "sign in",
  "header.readings": "readings",
  "header.account": "account",
  "header.signout": "sign out",
  "pro.badge": "Pro",
  "pro.upgrade.cta": "Go Pro · $8 / month",
  "pro.upgrade.body":
    "Pro members get unlimited readings and long evenings with Luna — and early access to Kai when he opens.",
  "pro.upgrade.loading": "Opening checkout…",
  "pro.upgrade.error": "Something went wrong. Try again.",
  "pro.manage": "Manage subscription",

  "pricing.kicker": "Noctua plans",
  "pricing.title": "Pricing",
  "pricing.subtitle": "Choose the experience that's right for you.",
  "pricing.cta.signin": "Sign in to go Pro",

  "pricing.free.kicker": "what you have",
  "pricing.free.name": "Free",
  "pricing.free.price_suffix": "forever",
  "pricing.free.tagline":
    "Three readings, thirty messages a day. Every day. Quiet, no card needed.",
  "pricing.free.feat.readings": "3 readings with Luna per day",
  "pricing.free.feat.chats": "30 chat messages per day",
  "pricing.free.feat.daily": "A new card waiting for you each morning",
  "pricing.free.feat.saved": "Every reading stays — yours to revisit",
  "pricing.free.footer": "no upgrade needed",

  "pricing.pro.kicker": "when one night isn't enough",
  "pricing.pro.name": "Pro",
  "pricing.pro.price_suffix": "/ month",
  "pricing.pro.tagline":
    "Stay as long as you want. Ask one more thing, then one more.",
  "pricing.pro.feat.readings": "Unlimited readings with Luna",
  "pricing.pro.feat.chats": "Long evenings with Luna · 100 messages a day",
  "pricing.pro.feat.kai": "Early access to Kai when he opens",
  "pricing.pro.feat.cancel": "Cancel anytime, keep everything",

  "pricing.faq.title": "Small print, in plain words",
  "pricing.faq.renew.q": "When does my subscription renew?",
  "pricing.faq.renew.a":
    "Monthly, on the day you started. Stripe sends you a receipt by email each time.",
  "pricing.faq.cancel.q": "Can I cancel anytime?",
  "pricing.faq.cancel.a":
    "Yes. You keep Pro access until the end of the billing period, then it stops. No questions, no email exchange.",
  "pricing.faq.data.q": "What happens to my readings if I cancel?",
  "pricing.faq.data.a":
    "They stay. Everything you've done with Luna is yours forever — you go back to the free limits, but nothing is taken away.",
  "pricing.faq.charge.q": "Will my card be charged automatically?",
  "pricing.faq.charge.a":
    "Yes, until you cancel. You can manage your subscription anytime from \"Manage subscription\" in your account menu.",
  "pricing.legal.stripe":
    "Powered by Stripe. Card details never touch Noctua's servers.",
  "pricing.legal.privacy": "Privacy policy",
  "auth.signin.title": "Sign in",
  "auth.signin.desc": "Welcome back. Sign in with the email and password you registered with.",
  "auth.signin.email_placeholder": "you@example.com",
  "auth.signin.password_placeholder": "password",
  "auth.signin.cta": "Sign in",
  "auth.signin.submitting": "Signing in…",
  "auth.signin.forgot": "Forgot password?",
  "auth.signin.switch_to_register": "Don't have an account? Create one →",
  "auth.signin.error.invalid": "Email or password is incorrect.",
  "auth.signin.error.unverified": "Your email isn't verified yet. Check your inbox for the verification link.",
  "auth.signin.error.generic": "Couldn't sign in. Try again.",
  "auth.signin.back": "← back",
  "auth.register.title": "Create account",
  "auth.register.desc": "Pick an email and a password. We'll send you one email to verify — click the link and you're in.",
  "auth.register.password_hint": "At least 8 characters.",
  "auth.register.cta": "Create account",
  "auth.register.submitting": "Creating…",
  "auth.register.switch_to_signin": "Already have an account? Sign in →",
  "auth.register.sent.title": "Check your email",
  "auth.register.sent.desc": "We sent a verification link to {email}. Open it to finish setting up your account.",
  "auth.register.error.taken": "An account with this email already exists. Try signing in.",
  "auth.register.error.weak": "Password is too short. Use at least 8 characters.",
  "auth.register.error.generic": "Couldn't create the account. Try again.",
  "auth.forgot.title": "Reset password",
  "auth.forgot.desc": "Enter your email — we'll send a link to set a new password.",
  "auth.forgot.cta": "Send reset link",
  "auth.forgot.sent.title": "Check your email",
  "auth.forgot.sent.desc": "If an account exists for {email}, we sent a reset link. Open it on this device to continue.",
  "auth.forgot.back_to_signin": "← back to sign in",
  "auth.reset.title": "Set a new password",
  "auth.reset.desc": "Pick a new password for your account. You'll stay signed in after this.",
  "auth.reset.cta": "Save new password",
  "auth.reset.submitting": "Saving…",
  "auth.reset.done.title": "Password updated",
  "auth.reset.done.desc": "You're all set.",
  "auth.reset.done.cta": "Continue",
  "auth.reset.error": "Couldn't save the password. The reset link may have expired — request a new one.",
  "auth.callback.processing": "Signing you in…",
  "auth.callback.error":
    "That link didn't work. It may have expired. Try again.",

  "install.title": "Keep Luna close",
  "install.desc":
    "Add Noctua to your home screen. Opens in one tap, no browser bar, and your readings are there waiting.",
  "install.android.cta": "Add to home screen",
  "install.ios.step1": "Tap the share button",
  "install.ios.step2": "Scroll and tap \"Add to Home Screen\"",
  "install.ios.step3": "Tap \"Add\" in the top right",
  "install.dismiss": "not now",
  "install.later": "maybe later",

  "readings.title": "Journal",
  "readings.subtitle": "Every reading you've drawn, kept like notes from a quiet evening.",
  "readings.empty.title": "Nothing here yet.",
  "readings.empty.cta": "Start a reading",
  "readings.detail.followup": "Follow-up",
  "readings.detail.back": "← all readings",
  "readings.detail.continue": "continue this reading →",

  "daily.kicker": "tonight's card",
  "daily.title": "One card for today",
  "daily.empty.title": "Luna hasn't pulled a card yet.",
  "daily.empty.desc":
    "Check back in a few minutes — or ask her for three of your own.",
  "daily.cta": "Ask for three of your own →",
  "daily.fallback.notice":
    "the quiet version — no note tonight, just the card",

  "push.label": "each morning — tonight's card",
  "push.enable": "turn on",
  "push.enabled": "on",
  "push.turn_off": "turn off",
  "push.denied.hint":
    "notifications are blocked for this site. enable them in browser settings to turn this on.",
  "push.unsupported":
    "this browser doesn't support push notifications.",
  "push.ios.needs_install":
    "add Noctua to your home screen first — iOS only delivers push to installed apps.",
  "push.working": "…",
  "push.error.generic":
    "couldn't turn that on. try again in a minute.",

  "share.button": "share",
  "share.title": "Take it with you",
  "share.desc":
    "Save it, post it, keep it. What you asked and what she said stays between us.",
  "share.download": "Download",
  "share.native": "Share…",
  "share.close": "close",
  "share.loading": "Drawing your card…",
  "share.error": "Couldn't generate the image. Try again.",
  "share.native.title": "A reading from Noctua",
  "share.native.text":
    "Luna pulled three cards for me tonight. Here's what she said.",
  "share.og.kicker": "a reading",
  "share.og.asked": "you asked",
  "share.copy_link": "Copy link",
  "share.copied": "Copied",
  "share.page.cta": "Ask your own question",
  "share.page.cta_body":
    "This is one reading from Noctua. Luna will draw three cards for you, too — your question, your night.",

  "chat.title": "with Luna",
  "chat.gate.title": "Luna hasn't read for you yet.",
  "chat.gate.desc":
    "Chat opens up once you've done a reading together. Pull three cards first — that's how you two meet.",
  "chat.gate.cta": "Begin a reading →",
  "chat.input.placeholder": "say anything.",
  "chat.send": "send",
  "chat.opening.loading": "Luna is starting a sentence…",
  "chat.signin.required": "sign in to chat with Luna",
  "chat.error.generic": "lost the connection. try again in a minute.",
  "chat.back": "← back",
  "chat.clear": "clear",
  "chat.spread.label": "from your last reading",
  "chat.spread.collapse": "hide",
  "chat.spread.expand": "show",
  "chat.clear.confirm":
    "Clear this whole conversation? Luna will start fresh next time.",

  "quota.reading.remaining": "tonight · {n}/3 left",
  "quota.reading.last": "last one tonight.",
  "quota.chat.remaining": "tonight · {n}/30",
  "quota.exhausted.reading.title": "That's three for tonight.",
  "quota.exhausted.chat.title": "We've talked enough for tonight.",
  "quota.exhausted.body": "Come back tomorrow — or unlock unlimited.",
  "quota.exhausted.later": "tomorrow",
  "quota.exhausted.unlock": "unlock →",
  "waitlist.title": "Noctua Pro is coming.",
  "waitlist.desc":
    "Leave your email. I'll write when it's ready — half off your first month.",
  "waitlist.email.placeholder": "you@example.com",
  "waitlist.submit": "join the waitlist",
  "waitlist.submitting": "sending…",
  "waitlist.submitted": "You're in. I'll write when it's ready.",
  "waitlist.error": "Something went wrong. Try again.",

  "readers.section.label": "Inside the shop",
  "readers.section.heading": "Tonight's readers",
  "readers.luna.name": "Luna",
  "readers.luna.tagline": "after dark in the old town",
  "readers.luna.bio":
    "Luna, 31, from Edinburgh. Spent her twenties in London reading English, came back to the Old Town at 29 to open a secondhand bookshop — where a black-and-white cat named Fowl lives on the counter. Learned tarot from her Irish grandmother at sixteen, a quiet Celtic tradition.",
  "readers.luna.status": "Reading tonight",
  "readers.luna.cta": "Sit with Luna",
  "readers.kai.name": "Kai",
  "readers.kai.tagline": "arriving soon",
  "readers.kai.teaser.label": "coming soon",
  "readers.kai.teaser.body":
    "A different voice. A different way of sitting with the cards.",
  "readers.kai.status": "The seat is being warmed",
  "readers.kai.cta_disabled": "Soon",
  "readers.house_note": "First one's on the house",
  "readers.drawer.label": "reader",
  "readers.drawer.close": "close",

  "journal.kicker": "noctua archive",
  "journal.count.label": "Every reading you've drawn",
  "journal.filter.search.placeholder": "Search your journal",
  "journal.filter.time.label": "Time range",
  "journal.filter.time.all": "All time",
  "journal.filter.time.7d": "Last 7 days",
  "journal.filter.time.30d": "Last 30 days",
  "journal.filter.empty": "Nothing matches that search.",
  "journal.rail.reader": "Tonight's reader",
  "journal.rail.stay": "Stay with Luna",
  "journal.rail.note.title": "Three cards.\nOne question.\nRight now.",
  "journal.rail.note.empty": "Keep coming back to what matters.",

  "sidebar.nav.home": "Home",
  "sidebar.nav.table": "Table",
  "sidebar.nav.chat": "Chat with Luna",
  "sidebar.nav.journal": "Journal",
  "sidebar.nav.readers": "Readers",
  "sidebar.nav.pricing": "Pricing",
  "sidebar.new_reading": "New reading",
  "sidebar.quota.title": "Tonight's readings",
  "sidebar.quota.used": "used tonight",
  "sidebar.quota.resets": "Resets in {n}h",
  "sidebar.motto": "After dark is when the answers speak.",

  "meta.title": "Noctua — Three cards. One question. After dark.",
  "meta.description":
    "A quiet place to ask what you can't ask anyone else. Luna is waiting.",
};

const ZH: Dict = {
  "landing.kicker": "深夜塔罗",
  "landing.h1.line1": "三张牌。",
  "landing.h1.line2": "一个问题。",
  "landing.h1.line3": "就现在。",
  "landing.intro": "心里那件绕不开的事。",
  "landing.cta": "开始占卜",
  "landing.free": "第一次算我请",
  "landing.letter.label": "露娜写的几句",
  "landing.letter.p1.lead": "你",
  "landing.letter.p1.rest":
    "跟我说今晚心里那件事。一句话就行，不用组织语言。",
  "landing.letter.p2":
    "我抽三张牌，直接告诉你牌在说什么。不扯玄学。",
  "landing.letter.sig": "—— 露娜",
  "landing.tonight.label": "露娜的牌",
  "landing.tonight.attr": "深夜抽于爱丁堡",
  "landing.footer": "noctua · 深夜的塔罗",
  "landing.scroll_hint": "向下走 · 进店",
  "footer.privacy": "隐私",
  "footer.terms": "使用条款",

  "compose.kicker": "开始一次新的",
  "compose.h1.line1": "今晚",
  "compose.h1.line2": "在想什么？",
  "compose.intro":
    "怎么想就怎么写。一句话也行。露娜不会催你，也不会对你问的问题有什么评价。",
  "compose.placeholder":
    "从哪句开始都行。哪怕只是一个一闪而过的念头。",
  "compose.borrow": "也可以挑一句",
  "compose.example.1": "夹在两个选择中间，哪个都觉得不对。",
  "compose.example.2": "说不上哪里不对，但就是不对劲。",
  "compose.example.3": "说过不再见的那个人，我又联系了。",
  "compose.cta": "抽三张牌",
  "compose.ppp": "过去 · 当下 · 未来",

  "shuffling.text": "露娜在为你抽牌……",

  "reading.asked": "你问的",
  "reading.luna": "露娜",
  "reading.error.network":
    "刚才没接上露娜。过几分钟再试一次。",
  "reading.error.interrupted":
    "占卜中断了。刷新一下，等你准备好再继续。",
  "reading.followup.label": "继续聊",
  "reading.followup.placeholder":
    "她说的哪句，你还想再聊聊？",
  "reading.followup.send": "发送",
  "reading.followup.end": "就到这儿 ↓",
  "reading.followup.chat": "和露娜继续聊 →",
  "reading.retell.notice": "这次是用英文写的。",
  "reading.retell.cta": "让露娜用中文重讲一遍 →",
  "reading.continue.cta": "让露娜接着说 →",
  "reading.continue.streaming": "露娜正在接着说……",

  "pos.past": "过去",
  "pos.present": "当下",
  "pos.future": "未来",
  "pos.reversed": "逆位",

  "quote.fool":
    "所有事情的开头，都是那个冒失的你。那个谨慎的你，只是把它收尾。",
  "quote.magician":
    "你需要的东西，其实已经摆在你面前的桌子上了。你只是还没伸手去碰。",
  "quote.high_priestess":
    "你正在想的那件事，越用力越想不清。它会在安静里，自己浮上来。",
  "quote.empress":
    "柔软不是强大的反面。有时候，它只是强大卸下表演之后，本来的样子。",
  "quote.emperor":
    "好的秩序不是笼子。是让那些柔软的部分，能存在而不散架的东西。",
  "quote.hierophant":
    "有些老规矩是有道理才留下来的。有些不是。功夫是要看清哪种是哪种。",
  "quote.lovers":
    "真正的选择不在两件事之间。是在你现在的样子，和你正要长成的样子之间。",
  "quote.chariot":
    "两股力气往反方向拉，也能把你带到目的地。你只需要两根缰绳都抓住。",
  "quote.strength":
    "最有力的动作不是声音最大的那个。是那个拒绝变成伤害你的东西的动作。",
  "quote.hermit":
    "灯不是用来照亮路的。是让你敢相信自己脚下的每一步。",
  "quote.wheel":
    "轮子在转，你拦不住。但下次它转回来的时候，你手里攥着什么，是你能选的。",
  "quote.justice":
    "公平不是平均。是每个人都只承担自己真正答应要承担的那一份。",
  "quote.hanged":
    "景色变了，是因为你倒着看。再让它这样一会儿。",
  "quote.death":
    "你真正在乎的，没人能从你手里拿走。被拿走的，只是你已经长出去的那些。",
  "quote.temperance":
    "别把滚烫的一口气倒进冷的里。让它们慢慢碰上。就是这个诀窍。",
  "quote.devil":
    "那根链子其实没锁。你只是还没低头看一眼自己的手腕。",
  "quote.tower":
    "正在塌的那个东西，其实早就空了。这不是结束——这是它终于诚实的一刻。",
  "quote.star":
    "当你再也不想找证据的时候，记得——更难的日子你也走过来了，那时也没什么证据。",
  "quote.moon":
    "不是每一种「不对劲」都是警告。有时候，只是身体终于觉得够安全，才敢让你察觉到。",
  "quote.sun":
    "喜悦不是因为事情变容易了才来。它是因为你终于不再假装自己没资格拥有它，才来的。",
  "quote.judgement":
    "那声召唤不是让你变成一个新的人。是让你承认——你其实已经悄悄变成了那个人。",
  "quote.world":
    "其实你已经知道了。你只是还在等一个许可——让自己活得像真的知道了一样。",
  "quote.default": "让牌说话。那个声音，你会认出来的。",

  "header.signin": "登录",
  "header.readings": "历史",
  "header.account": "账号",
  "header.signout": "退出",
  "pro.badge": "Pro",
  "pro.upgrade.cta": "升级 Pro · $8/月",
  "pro.upgrade.body": "Pro 会员无限次解读，和露娜聊到深夜——凯开门时也优先体验。",
  "pro.upgrade.loading": "跳转中…",
  "pro.upgrade.error": "出了点问题，请重试。",
  "pro.manage": "管理订阅",

  "pricing.kicker": "Noctua 方案",
  "pricing.title": "定价",
  "pricing.subtitle": "选择适合你的体验。",
  "pricing.cta.signin": "登录后升级",

  "pricing.free.kicker": "你现在拥有的",
  "pricing.free.name": "免费",
  "pricing.free.price_suffix": "永远",
  "pricing.free.tagline":
    "每天三次解读，三十句对话。日日如此，不需要卡。",
  "pricing.free.feat.readings": "每天和露娜做 3 次解读",
  "pricing.free.feat.chats": "每天 30 句对话",
  "pricing.free.feat.daily": "每个清晨，一张新的牌在等你",
  "pricing.free.feat.saved": "每一次解读，永远留在那里",
  "pricing.free.footer": "无需升级",

  "pricing.pro.kicker": "一晚不够的时候",
  "pricing.pro.name": "Pro",
  "pricing.pro.price_suffix": "/月",
  "pricing.pro.tagline":
    "想坐多久就坐多久。再问一个，再问一个。",
  "pricing.pro.feat.readings": "无限次和露娜解读",
  "pricing.pro.feat.chats": "和露娜的长夜 · 每天 100 句对话",
  "pricing.pro.feat.kai": "凯开门时，优先体验",
  "pricing.pro.feat.cancel": "随时取消，所有都保留",

  "pricing.faq.title": "用大白话说的细节",
  "pricing.faq.renew.q": "订阅什么时候续费？",
  "pricing.faq.renew.a":
    "按月续费，从你开通那天算起。每次续费 Stripe 都会给你发邮件收据。",
  "pricing.faq.cancel.q": "可以随时取消吗？",
  "pricing.faq.cancel.a":
    "可以。取消后，Pro 权益保留到当月结束，然后回到免费版。不需要解释，不需要发邮件给我们。",
  "pricing.faq.data.q": "取消之后，我以前的解读还在吗？",
  "pricing.faq.data.a":
    "都在。你和露娜的每一次对话都永远属于你——你只是回到了免费版的每日限额，没有任何东西被拿走。",
  "pricing.faq.charge.q": "会自动扣款吗？",
  "pricing.faq.charge.a":
    "会的，直到你取消。任何时候都可以在账户菜单的「管理订阅」里操作。",
  "pricing.legal.stripe":
    "由 Stripe 提供支付服务。你的卡号永远不会经过 Noctua 的服务器。",
  "pricing.legal.privacy": "隐私政策",
  "auth.signin.title": "登录",
  "auth.signin.desc": "用你注册时的邮箱和密码登录。",
  "auth.signin.email_placeholder": "your@email.com",
  "auth.signin.password_placeholder": "密码",
  "auth.signin.cta": "登录",
  "auth.signin.submitting": "正在登录……",
  "auth.signin.forgot": "忘记密码？",
  "auth.signin.switch_to_register": "还没有账号？去注册 →",
  "auth.signin.error.invalid": "邮箱或密码不对。",
  "auth.signin.error.unverified": "这个邮箱还没验证。去收件箱点一下确认链接。",
  "auth.signin.error.generic": "登录失败，再试一次。",
  "auth.signin.back": "← 返回",
  "auth.register.title": "注册",
  "auth.register.desc": "填邮箱和密码。我们会给你发一封验证邮件，点链接确认就完成了。",
  "auth.register.password_hint": "至少 8 个字符。",
  "auth.register.cta": "注册",
  "auth.register.submitting": "正在创建……",
  "auth.register.switch_to_signin": "已有账号？去登录 →",
  "auth.register.sent.title": "去收邮箱",
  "auth.register.sent.desc": "验证链接已经发到 {email}。点链接完成注册。",
  "auth.register.error.taken": "这个邮箱已经注册过了，直接去登录吧。",
  "auth.register.error.weak": "密码太短，至少 8 个字符。",
  "auth.register.error.generic": "没注册成功，再试一次。",
  "auth.forgot.title": "重置密码",
  "auth.forgot.desc": "输入你的邮箱，我们给你发一条重置链接。",
  "auth.forgot.cta": "发送重置链接",
  "auth.forgot.sent.title": "去收邮箱",
  "auth.forgot.sent.desc": "如果 {email} 存在账户，我们已经把重置链接发过去了。在这台设备上点开继续。",
  "auth.forgot.back_to_signin": "← 返回登录",
  "auth.reset.title": "设置新密码",
  "auth.reset.desc": "为你的账户设置一个新密码。设置完会自动保持登录。",
  "auth.reset.cta": "保存新密码",
  "auth.reset.submitting": "保存中……",
  "auth.reset.done.title": "密码已更新",
  "auth.reset.done.desc": "好了。",
  "auth.reset.done.cta": "继续",
  "auth.reset.error": "保存失败——重置链接可能过期了，重新申请一条。",
  "auth.callback.processing": "正在登录……",
  "auth.callback.error": "这个链接失效了——可能过期了。再试一次。",

  "install.title": "把露娜放在手边",
  "install.desc":
    "把 Noctua 加到主屏幕。一点就开，没有浏览器边框，你的占卜都在里面等着。",
  "install.android.cta": "添加到主屏幕",
  "install.ios.step1": "点一下分享按钮",
  "install.ios.step2": "往下滑，点「添加到主屏幕」",
  "install.ios.step3": "右上角点「添加」",
  "install.dismiss": "先不了",
  "install.later": "下次再说",

  "readings.title": "占卜日记",
  "readings.subtitle": "你做过的每一次占卜，都像夜里写下的一段笔记。",
  "readings.empty.title": "还是空的。做过占卜之后，都会出现在这里。",
  "readings.empty.cta": "开始一次占卜",
  "readings.detail.back": "← 全部占卜",
  "readings.detail.continue": "继续这次占卜 →",
  "readings.detail.followup": "后续",

  "daily.kicker": "今日的牌",
  "daily.title": "今日的牌",
  "daily.empty.title": "露娜还没抽牌。",
  "daily.empty.desc": "过几分钟再来看看——或者直接让她给你抽三张。",
  "daily.cta": "让她为我抽三张 →",
  "daily.fallback.notice": "安静的版本——今晚没有附言，只有这张牌",

  "push.label": "每天早上——今天的牌",
  "push.enable": "开启",
  "push.enabled": "已开启",
  "push.turn_off": "关闭",
  "push.denied.hint":
    "这个网站的通知被浏览器屏蔽了。去浏览器设置里打开它才能启用。",
  "push.unsupported": "这个浏览器不支持推送通知。",
  "push.ios.needs_install":
    "先把 Noctua 加到主屏幕——iOS 只给已安装的 app 发推送。",
  "push.working": "……",
  "push.error.generic": "没能打开，过一会儿再试试。",

  "share.button": "分享",
  "share.title": "带走这张牌",
  "share.desc":
    "可以存下来，也可以发到任何地方。你问的和她说的，就在我们俩之间。",
  "share.download": "保存图片",
  "share.native": "分享到…",
  "share.close": "关闭",
  "share.loading": "露娜在为你画牌……",
  "share.error": "生成失败，再试一次。",
  "share.native.title": "露娜的一次占卜",
  "share.native.text": "今晚露娜给我抽了三张牌。她是这样说的。",
  "share.og.kicker": "一次占卜",
  "share.og.asked": "你问的",
  "share.copy_link": "复制链接",
  "share.copied": "已复制",
  "share.page.cta": "去问你的问题",
  "share.page.cta_body": "这是 Noctua 的一次占卜。露娜也会为你抽三张牌——你的问题，你的夜晚。",

  "chat.title": "和露娜聊聊",
  "chat.gate.title": "露娜还没给你读过牌。",
  "chat.gate.desc":
    "聊天是占卜之后才打开的。先抽三张——你们是这样认识的。",
  "chat.gate.cta": "开始一次占卜 →",
  "chat.input.placeholder": "想说什么都可以。",
  "chat.send": "发送",
  "chat.opening.loading": "露娜在想第一句话……",
  "chat.signin.required": "登录之后才能和露娜聊",
  "chat.error.generic": "刚才断了一下，再发一次。",
  "chat.back": "← 返回",
  "chat.clear": "清空",
  "chat.spread.label": "刚刚那次占卜",
  "chat.spread.collapse": "收起",
  "chat.spread.expand": "展开",
  "chat.clear.confirm": "清空整段对话？下次打开露娜会是第一句。",

  "quota.reading.remaining": "今晚 · 剩 {n}/3",
  "quota.reading.last": "最后一次了。",
  "quota.chat.remaining": "今晚 · {n}/30",
  "quota.exhausted.reading.title": "今晚的三次读完了。",
  "quota.exhausted.chat.title": "今晚聊到这儿了。",
  "quota.exhausted.body": "明天再来——或者先解锁无限次数。",
  "quota.exhausted.later": "明天再来",
  "quota.exhausted.unlock": "先解锁 →",
  "waitlist.title": "Noctua Pro 快上线了。",
  "waitlist.desc": "留个邮箱。好了我会写信告诉你——第一个月五折。",
  "waitlist.email.placeholder": "your@email.com",
  "waitlist.submit": "加入等候名单",
  "waitlist.submitting": "提交中……",
  "waitlist.submitted": "好了。上线我会写信告诉你。",
  "waitlist.error": "出了点问题。再试一次。",

  "readers.section.label": "店里",
  "readers.section.heading": "今晚的塔罗师",
  "readers.luna.name": "露娜",
  "readers.luna.tagline": "在老城的夜里",
  "readers.luna.bio":
    "露娜，31 岁，爱丁堡人。18 岁去伦敦读英文系，29 岁搬回老城开了家二手书店，店里养着一只叫 Fowl 的黑白猫。十六岁跟外婆学塔罗——外婆是爱尔兰移民。",
  "readers.luna.status": "今晚开张",
  "readers.luna.cta": "和露娜坐下",
  "readers.kai.name": "凯",
  "readers.kai.tagline": "正在入职",
  "readers.kai.teaser.label": "正在入职",
  "readers.kai.teaser.body":
    "另一个声音。另一种陪你读牌的方式。",
  "readers.kai.status": "座位还在暖着",
  "readers.kai.cta_disabled": "暂未开张",
  "readers.house_note": "第一次算我请",
  "readers.drawer.label": "塔罗师",
  "readers.drawer.close": "关闭",

  "journal.kicker": "noctua 档案",
  "journal.count.label": "每一次抽牌都会留在这里",
  "journal.filter.search.placeholder": "搜索你的占卜记录",
  "journal.filter.time.label": "时间范围",
  "journal.filter.time.all": "全部时间",
  "journal.filter.time.7d": "最近 7 天",
  "journal.filter.time.30d": "最近 30 天",
  "journal.filter.empty": "没有找到匹配的记录。",
  "journal.rail.reader": "今晚的塔罗师",
  "journal.rail.stay": "和露娜多坐一会儿",
  "journal.rail.note.title": "三张牌。\n一个问题。\n就现在。",
  "journal.rail.note.empty": "重要的事，值得一问再问。",

  "sidebar.nav.home": "首页",
  "sidebar.nav.table": "牌桌",
  "sidebar.nav.chat": "和露娜聊聊",
  "sidebar.nav.journal": "占卜日记",
  "sidebar.nav.readers": "占卜师",
  "sidebar.nav.pricing": "定价",
  "sidebar.new_reading": "新的解读",
  "sidebar.quota.title": "今晚的解读",
  "sidebar.quota.used": "今晚已用",
  "sidebar.quota.resets": "{n} 小时后重置",
  "sidebar.motto": "天黑以后，答案才开口。",

  "meta.title": "Noctua · 三张牌。一个问题。天黑以后。",
  "meta.description":
    "一间安静的房间，和露娜聊聊那些你对谁都开不了口的事。",
};

export const DICTS: Record<Locale, Dict> = { en: EN, zh: ZH };

// Flavor text that cycles while Luna's response is loading. Kept as an array
// (not in the typed dict) so we can easily tweak the pool without fighting
// TypeScript over key shapes.
export const WAITING_MESSAGES: Record<Locale, string[]> = {
  en: [
    "Luna is sitting with your cards…",
    "She's holding your question for a moment…",
    "She's choosing her first sentence…",
    "The cards are still quiet…",
    "She needs a minute…",
    "Luna is breathing in…",
    "She's re-reading what you asked…",
  ],
  zh: [
    "露娜正在看你的牌……",
    "她在把你的问题放在心里……",
    "她在斟酌第一句话……",
    "牌面还在沉默……",
    "她需要一会儿……",
    "露娜深吸了一口气……",
    "她又把你的问题读了一遍……",
  ],
};

export type TKey = keyof Dict;

export function translate(locale: Locale, key: TKey): string {
  return DICTS[locale][key] ?? DICTS.en[key] ?? key;
}
