"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
export default function Home() {
  return (
    <main>
      <section className="hero">
        <Image
          src="/cover.png"
          alt="LIGAKI studio campaign in bone and charcoal"
          fill
          priority
          sizes="100vw"
        />
        <motion.div
          initial={{ y: 14 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <small>Collection 01 &nbsp; / &nbsp; Essentials</small>
          <h1>
            Wear Your
            <br />
            World.
          </h1>
          <Link className="cta" href="/essentials">
            Explore collection <ArrowRight />
          </Link>
        </motion.div>
      </section>
      <section className="edit">
        <div className="flex items-center justify-between">
          <h2>Shop by category</h2>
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
              <div
                className="photo"
                style={{ backgroundPosition: (i * 100) / 3 + "% 0" }}
              />
              {x}
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="studio">
        <small>Inside LIGAKI</small>
        <h2>The design studio</h2>
        <Link href="/studio">
          Discover the artwork <ArrowRight />
        </Link>
      </section>
    </main>
  );
}
