import Image from "next/image";
import Link from "next/link";
import "./style.css";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  Globe,
} from "lucide-react";
import { cookies } from "next/headers";
import { market } from "./actions";
export const metadata = {
  title: { default: "LIGAKI — Wear Your World", template: "%s | LIGAKI" },
  description:
    "Explore Rwandan-inspired LIGAKI designs for women, men, kids and the home.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jar = await cookies();
  const nav = [
    "New Arrivals",
    "Men",
    "Women",
    "Kids",
    "Home & Living",
    "Accessories",
    "Art & Prints",
    "Gifts",
    "Sale",
  ].map((x) => (
    <Link
      key={x}
      href={"/" + x.toLowerCase().replaceAll(" & ", "-").replaceAll(" ", "-")}
    >
      {x}
    </Link>
  ));
  return (
    <html lang="en">
      <body>
        <div className="bar">Inspired by Rwanda. Designed for the world.</div>
        <header>
          <details className="mobile">
            <summary aria-label="Menu">
              <Menu />
            </summary>
            <nav>
              {nav}
              <Link href="/account">Account</Link>
              <Link href="/wishlist">Wishlist</Link>
            </nav>
          </details>
          <Link className="logo" href="/">
            <Image
              src="/ligaki-ink.svg"
              width={152}
              height={26}
              unoptimized
              alt="LIGAKI"
            />
          </Link>
          <nav>{nav}</nav>
          <div className="icons">
            {[Search, UserRound, Heart, ShoppingBag].map((Icon, i) => {
              const label = ["Search", "Account", "Wishlist", "Bag"][i];
              return (
                <Link
                  key={label}
                  aria-label={label}
                  href={"/" + label.toLowerCase()}
                >
                  <Icon />
                  {i === 3 &&
                    Number(jar.get("count")?.value) > 0 &&
                    jar.get("count")?.value}
                </Link>
              );
            })}
          </div>
        </header>
        {children}
        <footer>
          <div>
            <Link href="/" className="logo">
              <Image
                src="/ligaki-ivory.svg"
                width={152}
                height={26}
                unoptimized
                alt="LIGAKI"
              />
            </Link>
            <p>Wear Your World. Live Your Style.</p>
          </div>
          <div>
            {[
              "Studio",
              "Pets",
              "Seasonal",
              "About",
              "Contact",
              "FAQ",
              "Shipping & returns",
              "Privacy",
              "Terms",
              "Track",
            ].map((x) => (
              <Link key={x} href={"/" + x.toLowerCase().split(" ")[0]}>
                {x}
              </Link>
            ))}
          </div>
          <div>
            <Link href="/newsletter">Join the newsletter ↗</Link>
            <form action={market}>
              <Globe />
              <select
                aria-label="Market"
                name="country"
                defaultValue={jar.get("country")?.value || "DE"}
              >
                <option value="DE">Germany · EUR</option>
                <option value="PL">Poland · PLN</option>
                <option value="US">United States · USD</option>
              </select>
              <button>Apply</button>
            </form>
          </div>
        </footer>
      </body>
    </html>
  );
}
import "./gallery.css";
import "./colour.css";
