
import Link from "next/link";

const features = [
  {
    number: "01",
    icon: "↗",
    title: "Sell at a fair price",
    description:
      "Give your pre-loved household items a new home while earning a fair amount.",
    color: "bg-[#E8F5EE] text-[#087F5B]",
  },
  {
    number: "02",
    icon: "♡",
    title: "Donate with purpose",
    description:
      "Offer usable items for donation and connect with participating NGOs.",
    color: "bg-[#FFF1E4] text-[#B66B26]",
  },
  {
    number: "03",
    icon: "⌕",
    title: "Discover affordable finds",
    description:
      "Explore useful second-hand products without paying brand-new prices.",
    color: "bg-[#EAF0FC] text-[#4266A5]",
  },
];

const categories = [
  { icon: "🪑", name: "Furniture", detail: "Tables, chairs & more" },
  { icon: "📱", name: "Electronics", detail: "Devices & appliances" },
  { icon: "📚", name: "Books", detail: "Books & learning" },
  { icon: "🏠", name: "Home & Living", detail: "Everyday essentials" },
  { icon: "👕", name: "Fashion", detail: "Clothing & accessories" },
  { icon: "🚲", name: "Sports & Outdoors", detail: "Active lifestyle" },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Join the community and set up your personal profile.",
  },
  {
    number: "02",
    title: "Explore or list an item",
    description: "Browse affordable finds or list something you no longer need.",
  },
  {
    number: "03",
    title: "Connect and make an impact",
    description: "Connect with buyers or coordinate a donation with an NGO.",
  },
];

function Brand() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#087F5B] text-white shadow-lg shadow-[#087F5B]/20">
        <svg viewBox="0 0 40 40" width="29" height="29" fill="none">
          <path
            d="M29.8 7.5C18 7.2 9 12.5 9 22.5c0 5.7 4.2 9.5 9.1 9.5 10.5 0 14.5-12.5 11.7-24.5Z"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 33c4-8 10-13 18-18"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span>
        <span className="block text-2xl font-extrabold tracking-tight text-[#073B2B]">
          ReUse<span className="text-[#16A36A]">.</span>
        </span>
        <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#718078]">
          By View Corp
        </span>
      </span>
    </Link>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="M5 12h14m-7-7 7 7-7 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-[#D8EDE1] bg-[#E8F5EE] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#087F5B]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
        {eyebrow}
      </span>
      <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#073B2B] sm:text-5xl">
        {title}
      </h2>
      <p className="mt-5 text-sm leading-7 text-[#718078] sm:text-base">
        {description}
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#F7F9F7] text-[#17221D]">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-[#E8EDE9] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Brand />

          <nav className="hidden items-center gap-9 md:flex">
            <Link href="#about" className="text-sm font-semibold text-[#087F5B]">
              About
            </Link>
            <Link href="#categories" className="text-sm font-medium text-[#718078] transition hover:text-[#087F5B]">
              Categories
            </Link>
            <Link href="#how-it-works" className="text-sm font-medium text-[#718078] transition hover:text-[#087F5B]">
              How it works
            </Link>
            <Link href="#impact" className="text-sm font-medium text-[#718078] transition hover:text-[#087F5B]">
              Our impact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="hidden rounded-xl px-4 py-3 text-sm font-bold text-[#073B2B] transition hover:bg-[#F1F6F2] sm:block"
            >
              Log in
            </Link>
            <Link
              href="./auth/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#087F5B] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#087F5B]/15 transition hover:bg-[#075C43] sm:px-5"
            >
              Get started <Arrow />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative">
        <div className="absolute -right-40 -top-32 h-[520px] w-[520px] rounded-full bg-[#DDF1E4] opacity-70 blur-3xl" />
        <div className="absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-[#E8F5EE] blur-3xl" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-12 lg:py-28">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8EDE1] bg-white px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#16A36A]" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#087F5B]">
                A better way to reuse
              </span>
            </div>

            <h1 className="mt-8 max-w-2xl text-[46px] font-extrabold leading-[1.08] tracking-[-0.045em] text-[#073B2B] sm:text-6xl lg:text-[72px]">
              Don't waste it.
              <span className="block text-[#16A36A]">Reuse it.</span>
              <span className="block">Share the good.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#718078] sm:text-lg">
              Buy affordable pre-loved items, sell what you no longer need,
              or donate directly to participating NGOs. Make every useful
              item count.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="./auth/register"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#087F5B] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-[#087F5B]/20 transition hover:-translate-y-1 hover:bg-[#075C43]"
              >
                Join ReUse <Arrow />
              </Link>
              <Link
                href="./auth/login"
                className="inline-flex items-center justify-center rounded-xl border border-[#DCE5DF] bg-white px-7 py-4 text-sm font-bold text-[#073B2B] transition hover:border-[#087F5B]"
              >
                Explore your account
              </Link>
            </div>

            <div className="mt-11 flex flex-wrap gap-x-7 gap-y-4 border-t border-[#E2EAE4] pt-7">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#52645A]">
                <span className="text-[#16A36A]">✓</span>
                Fair-price marketplace
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#52645A]">
                <span className="text-[#16A36A]">✓</span>
                Direct donation pathway
              </div>
            </div>
          </div>

          {/* MARKETPLACE SHOWCASE */}
          <div className="relative mx-auto w-full max-w-[570px]">
            <div className="absolute -inset-4 rotate-3 rounded-[36px] bg-[#DCEFE3]" />

            <div className="relative rounded-[30px] border border-[#E5EAE7] bg-white p-5 shadow-2xl shadow-[#073B2B]/10 sm:p-7">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#16A36A]">
                    Community marketplace
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-[#073B2B]">
                    Discover something useful.
                  </h2>
                </div>
                <span className="rounded-full bg-[#E8F5EE] px-3 py-2 text-xs font-bold text-[#087F5B]">
                  Karachi
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">

                <div className="overflow-hidden rounded-2xl border border-[#E9EEEA]">
                  <div className="flex h-40 items-center justify-center bg-[#E8F1E9]">
                    <svg viewBox="0 0 160 130" className="h-32 w-full" fill="none">
                      <rect x="27" y="19" width="106" height="91" rx="12" fill="#C9DFCE" />
                      <rect x="35" y="28" width="90" height="65" rx="8" fill="#F7F9F7" />
                      <path d="M45 89h70M57 77V48h46v29M67 48V37h26v11M66 77h28" stroke="#087F5B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="p-3">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#087F5B]">Fair resale</span>
                    <p className="mt-2 text-sm font-bold text-[#17221D]">Give it a new home</p>
                    <p className="mt-1 text-[11px] text-[#718078]">Sell useful items</p>
                  </div>
                </div>

                <div className="mt-8 overflow-hidden rounded-2xl border border-[#E9EEEA]">
                  <div className="flex h-40 items-center justify-center bg-[#F8EEDF]">
                    <svg viewBox="0 0 160 130" className="h-32 w-full" fill="none">
                      <path d="M80 20c-24 0-43 19-43 43 0 29 43 57 43 57s43-28 43-57c0-24-19-43-43-43Z" fill="#F2D5A8" />
                      <path d="M80 91c-13-11-24-21-24-33a13 13 0 0 1 24-7 13 13 0 0 1 24 7c0 12-11 22-24 33Z" fill="#087F5B" />
                    </svg>
                  </div>
                  <div className="p-3">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#A66B1F]">Give directly</span>
                    <p className="mt-2 text-sm font-bold text-[#17221D]">Make a difference</p>
                    <p className="mt-1 text-[11px] text-[#718078]">Donate usable items</p>
                  </div>
                </div>

              </div>

              <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#073B2B] p-5 text-white">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl">
                  ♻
                </span>
                <div>
                  <p className="font-bold">One item. A new possibility.</p>
                  <p className="mt-1 text-xs text-white/60">
                    Less waste. More opportunities.
                  </p>
                </div>
                <Arrow />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPOSITION */}
      <section className="border-y border-[#E5EAE7] bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-7 px-5 py-9 sm:grid-cols-3 sm:px-8 lg:px-12">
          {[
            ["♻", "Reuse more", "Keep useful products in circulation."],
            ["♡", "Give directly", "Support charitable giving through NGOs."],
            ["⌕", "Buy smarter", "Discover affordable pre-loved items."],
          ].map(([icon, title, description]) => (
            <div key={title} className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5EE] text-2xl text-[#087F5B]">
                {icon}
              </span>
              <div>
                <h3 className="font-bold text-[#073B2B]">{title}</h3>
                <p className="mt-1 text-xs text-[#718078]">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        <SectionHeading
          eyebrow="Why ReUse"
          title="Good things deserve another life."
          description="ReUse brings together affordable shopping, responsible consumption and community support in one simple platform."
        />

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="group rounded-[26px] border border-[#E5EAE7] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B8DDC9] hover:shadow-xl hover:shadow-[#073B2B]/5"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${feature.color}`}>
                  {feature.icon}
                </span>
                <span className="text-sm font-bold text-gray-300">
                  {feature.number}
                </span>
              </div>
              <h3 className="mt-8 text-xl font-bold text-[#17221D]">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#718078]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="bg-white py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Explore marketplace"
            title="Find what you need."
            description="Explore different kinds of useful products and discover another person's pre-loved find."
          />

          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                href="./auth/login"
                className="group rounded-2xl border border-[#E5EAE7] bg-[#FCFDFC] p-5 text-center transition hover:-translate-y-1 hover:border-[#B8DDC9] hover:bg-[#F4FAF6]"
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5EE] text-3xl transition group-hover:scale-110">
                  {category.icon}
                </span>
                <h3 className="mt-4 text-sm font-bold text-[#073B2B]">
                  {category.name}
                </h3>
                <p className="mt-2 text-[10px] leading-5 text-[#718078]">
                  {category.detail}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Easy as one, two, three"
            title="Start making a difference."
            description="Getting started with ReUse is simple. Create an account and choose how you want to participate."
          />

          <div className="relative mt-16 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                {index !== 2 && (
                  <div className="absolute left-[58px] top-7 hidden h-px w-[calc(100%-20px)] border-t border-dashed border-[#B8D9C5] md:block" />
                )}
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087F5B] text-sm font-extrabold text-white shadow-lg shadow-[#087F5B]/20">
                  {step.number}
                </span>
                <h3 className="mt-7 text-xl font-bold text-[#073B2B]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-[#718078]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KHIDMAT */}
      <section id="impact" className="relative overflow-hidden bg-[#073B2B] py-24 text-white lg:py-28">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:px-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#9BE5BA]">
              ♡ Khidmat · Community service
            </span>
            <h2 className="mt-7 text-4xl font-extrabold leading-tight sm:text-5xl">
              Your extra can be
              <span className="block text-[#7CE0AD]">someone's essential.</span>
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-8 text-white/65 sm:text-base">
              A usable chair, a school bag, a book or a household item
              can help someone. ReUse aims to make donations easier to
              coordinate with participating NGOs.
            </p>
            <Link
              href="/register"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#16A36A] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#0E915D]"
            >
              Become a donor <Arrow />
            </Link>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-white/[0.06] p-7 sm:p-9">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#16A36A]/20 text-3xl text-[#7CE0AD]">
              ♡
            </span>
            <h3 className="mt-7 text-2xl font-bold">A more direct way to give.</h3>

            <div className="mt-8 space-y-7">
              {[
                ["Choose a participating NGO", "Explore organizations that are available on the platform."],
                ["Share your item", "Provide details and the condition of your donation."],
                ["Coordinate the handover", "Wait for confirmation and arrange the handover."],
              ].map(([title, description], index) => (
                <div key={title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#16A36A] text-sm font-bold">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-bold">{title}</h4>
                    <p className="mt-1 text-xs leading-6 text-white/55">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 border-t border-white/10 pt-5 text-xs leading-6 text-white/40">
              Donations depend on NGO availability and confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-24 sm:px-8 lg:px-12">
        <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[32px] bg-[#E8F5EE] px-7 py-16 text-center sm:px-14 lg:py-20">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#CDEAD8]" />
          <div className="absolute -bottom-36 -left-20 h-72 w-72 rounded-full bg-[#D5EDDF]" />

          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl text-[#087F5B] shadow-sm">
              ✳
            </span>
            <h2 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-[#073B2B] sm:text-5xl">
              Give useful things
              <span className="block text-[#16A36A]">a second life.</span>
            </h2>
            <p className="mt-5 text-sm leading-8 text-[#718078] sm:text-base">
              Join the ReUse community and make your next everyday choice count.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#087F5B] px-8 py-4 text-sm font-bold text-white shadow-xl shadow-[#087F5B]/20 transition hover:-translate-y-1 hover:bg-[#075C43]"
            >
              Create your profile <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B241B] text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Link href="/" className="inline-flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#16A36A] text-2xl font-black">
                  R
                </span>
                <span>
                  <span className="block text-2xl font-extrabold">ReUse.</span>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-white/45">
                    By View Corp
                  </span>
                </span>
              </Link>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
                A community marketplace where useful things find new homes
                and generosity finds a direct path.
              </p>

              <p className="mt-6 text-xs font-bold tracking-widest text-[#7CE0AD]">
                SELL FAIR. DONATE DIRECT. ZERO MIDDLEMEN.
              </p>
            </div>

            <div>
              <h3 className="font-bold">Explore</h3>
              <div className="mt-6 flex flex-col gap-4 text-sm text-white/50">
                <Link href="#about" className="transition hover:text-[#7CE0AD]">About ReUse</Link>
                <Link href="#categories" className="transition hover:text-[#7CE0AD]">Categories</Link>
                <Link href="#how-it-works" className="transition hover:text-[#7CE0AD]">How it works</Link>
                <Link href="#impact" className="transition hover:text-[#7CE0AD]">Our impact</Link>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Your account</h3>
              <div className="mt-6 flex flex-col gap-4 text-sm text-white/50">
                <Link href="/register" className="transition hover:text-[#7CE0AD]">Create account</Link>
                <Link href="/login" className="transition hover:text-[#7CE0AD]">Log in</Link>
                <Link href="/user/listings" className="transition hover:text-[#7CE0AD]">Manage listings</Link>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 text-xs text-white/35 sm:flex-row">
            <p>© 2026 ReUse by View Corp. All rights reserved.</p>
            <p>Give every useful item a second life.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
