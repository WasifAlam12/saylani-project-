
import LoginForm from "@/components/auth/LoginForm";
import "tailwindcss";
export default function LoginPage() {
  return (
    <main className="min-h-screen w-full overflow-hidden bg-[#F4F7F6]">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[44%_56%]">

        {/* Left Branding Panel */}
        <section className="relative flex min-h-[260px] items-center bg-[#073B2B] px-9 py-12 text-white sm:px-14 md:min-h-screen md:px-12 lg:px-[12%]">
          <div className="w-full max-w-md">
            <div className="mb-5 flex items-center gap-2">
              <span className="text-xl text-[#20C76B]">✿</span>
              <span className="text-sm font-bold tracking-wide">
                ReUse
              </span>
            </div>

            <h1 className="max-w-sm text-2xl font-bold leading-[1.2] tracking-tight sm:text-3xl">
              Sell Fair. Donate Direct.
              <br />
              Zero Middlemen.
            </h1>

            <p className="mt-4 text-[11px] font-medium text-white/65">
              by View Corp · Karachi
            </p>
          </div>

          <div className="pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-[#087F5B]" />
        </section>

        {/* Right Login Panel */}
        <section className="flex min-h-[500px] items-center justify-center bg-[#F4F7F6] px-5 py-14 md:min-h-screen">
          <div className="w-full max-w-[420px]">
            <LoginForm />
          </div>
        </section>

      </div>
    </main>
  );
}
