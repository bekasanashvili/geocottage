import Image from "next/image";
import type { ReactNode } from "react";
import { photos } from "@/lib/regions";

/** A page with its title on the mountain photo from the home page. */
export function Page({
  title,
  className = "",
  search,
  children,
}: {
  title: string;
  /** Sets the width of the title and the content together. */
  className?: string;
  /** A search bar for the bottom edge of the photo. */
  search?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="relative isolate -mt-16 flex min-h-64 items-end overflow-hidden bg-[#264c63] pt-24 pb-8 text-frost lg:min-h-88 lg:pb-10">
        <Image
          src={photos.hero}
          alt=""
          fill
          preload
          sizes="100vw"
          className="settle -z-10 object-cover object-[50%_42%] brightness-65"
        />
        <div className={`wrap ${className} ${search ? "pb-8" : ""}`}>
          <h1 className="page-title arrive wrap-anywhere">{title}</h1>
        </div>
      </div>
      {search}
      <div
        className={`wrap py-10 lg:py-14 ${search ? "max-lg:pt-16 lg:pt-20" : ""} ${className}`}
      >
        {children}
      </div>
    </>
  );
}
