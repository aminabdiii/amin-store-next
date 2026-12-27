import Link from "next/link";
import Image from "next/image";

function Logo() {
  return (
    <Link
      href="/home"
      className="flex select-none items-center justify-center gap-3"
    >
      <Image src="/logo.webp" width={56} height={56} className="size-14 object-contain" alt="" />
      <span className="base-gradient bg-gradient-to-r bg-clip-text text-lg font-bold text-transparent">
        AMiN <br /> STORE
      </span>
    </Link>
  );
}

export default Logo;
