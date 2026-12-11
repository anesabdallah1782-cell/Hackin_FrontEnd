import Image from "next/image";

const SOCIALS = [
  { name: "Instagram", src: "/images/instagram.png" },
  { name: "LinkedIn", src: "/images/linkedin.png" },
  { name: "Facebook", src: "/images/facebook.png" },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-brand">
      <div className="mx-auto flex min-h-[187px] max-w-[1440px] flex-wrap items-center justify-between gap-6 px-5 py-4 md:px-[94px]">
        <Image src="/images/logo-bulb.png" alt="" width={112} height={132} className="h-auto w-[90px] md:w-[112px]" />

        <div className="flex flex-col items-center gap-3">
          <div className="flex items-start gap-8">
            <p className="text-2xl font-extrabold text-black">Contact Us</p>
            <div className="text-[15px] font-semibold leading-[27px] text-black">
              <p>Phone:+213 797 99 93 49</p>
              <p>Email:example@gmail.com</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-2xl font-extrabold text-black">Our Media</p>
            {SOCIALS.map((s) => (
              <a key={s.name} href="#" aria-label={s.name} className="hover:opacity-80">
                <Image src={s.src} alt={s.name} width={44} height={44} />
              </a>
            ))}
          </div>
        </div>

        <Image src="/images/logo.png" alt="" width={128} height={116} className="h-auto w-[100px] md:w-[128px]" />
      </div>
    </footer>
  );
}
