import Image from "next/image";

/** Split screen of the "Login" / "Sign up" mockups: green form side, photo side. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1">
      <section className="flex w-full flex-col items-center bg-brand px-5 pb-16 lg:w-1/2">
        <h1 className="mt-[112px] text-[32px] font-extrabold text-forest">Welcome to Eco-Events</h1>
        <div className="mt-[90px] w-full max-w-[415px] rounded-[40px] bg-sage px-[30px] py-8">{children}</div>
      </section>
      <section className="relative hidden w-1/2 lg:block">
        <Image src="/images/auth.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
      </section>
    </div>
  );
}

export const authInputClass =
  "h-[45px] w-full rounded-[19.5px] border border-black bg-paper px-5 text-sm font-medium text-pine placeholder:text-pine focus:outline-none focus:ring-2 focus:ring-pine/40";

export const authButtonClass =
  "h-[45px] w-full rounded-[19.5px] bg-pine text-base font-semibold text-white transition hover:brightness-110 disabled:opacity-60";
