import Image from "next/image";
import Link from "next/link";

import { HomeEvents } from "./HomeEvents";

export default function HomePage() {
  return (
    <>
      <section className="mx-auto flex w-full max-w-[1440px] flex-col-reverse items-center justify-between gap-10 px-5 py-16 md:flex-row md:px-[157px] md:py-[133px]">
        <div className="max-w-[620px]">
          <h1 className="text-[34px] font-extrabold leading-tight text-black md:text-[38px]">Together for a greener future</h1>
          <p className="mt-3 text-base font-medium leading-6 text-black">
            Participate in our events to protect our environment and win green points.
          </p>
        </div>
        <Image
          src="/images/hero.jpg"
          alt="Hands holding a small globe with a plant"
          width={321}
          height={321}
          priority
          className="size-[321px] rounded-[24px] object-cover shadow-[0_10px_10px_rgba(0,0,0,0.25)] md:mr-[10px]"
        />
      </section>

      <section className="pb-[130px] pt-[50px]">
        <div className="flex items-center">
          <span className="h-[3px] w-[85px] bg-brand" />
          <Link
            href="/events"
            className="mx-3 grid h-11 w-[95px] shrink-0 place-items-center rounded-[20px] bg-mint text-base font-semibold text-white"
          >
            Events
          </Link>
          <span className="h-[3px] flex-1 bg-brand" />
        </div>
        <HomeEvents />
      </section>
    </>
  );
}
