"use client";
import { Mock, Grid } from "./wardrobe";
import { apparel } from "../lib/wardrobe";
import { designs } from "../lib/designs";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
export default function Home() {
  return (
    <main>
      <section className="hero">
        <Image
          src="/kigali.png"
          alt="Oxblood hoodie and pine chevron track jacket against the Kigali skyline"
          fill
          priority
          sizes="100vw"
        />
        <motion.div
          initial={{ y: 14 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <small>Collection 02 &nbsp; / &nbsp; Rwanda</small>
          <h1>
            The Kigali
            <br />
            Edit.
          </h1>
          <Link className="cta" href="/kigali-edit">
            Explore collection <ArrowRight />
          </Link>
        </motion.div>
      </section>
      <section className="edit latest">
        <div className="flex items-center justify-between">
          <h2>New silhouettes</h2>
          <Link href="/kigali-edit">
            View all <ArrowRight />
          </Link>
        </div>
        <Grid items={apparel.slice(0, 4)} />
      </section>
      <section className="edit">
        <div className="flex items-center justify-between">
          <h2>Explore by category</h2>
          <Link href="/all">
            View all <ArrowRight />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {["Men", "Women", "Kids", "Home & Living"].map((x, i) => (
            <Link
              key={x}
              href={"/" + ["men", "women", "kids", "home-living"][i]}
            >
              <Mock d={[apparel[4], apparel[5], designs[2], designs[3]][i]} />
              {x}
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="studio">
        <small>Inspired by Rwanda</small>
        <h2>Sixteen original prints</h2>
        <Link href="/studio">
          Discover the artwork <ArrowRight />
        </Link>
      </section>
    </main>
  );
}
