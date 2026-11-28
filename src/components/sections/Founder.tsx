"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Download, MapPin, User } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

const initials = SITE_CONFIG.developerName
  .split(" ")
  .filter((_, i, arr) => i === 0 || i === arr.length - 1)
  .map((n) => n[0])
  .join("");

export function Founder() {
  return (
    <section className="py-24 px-6 md:px-12">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="grid md:grid-cols-[auto_1fr] gap-10 md:gap-14 items-center p-8 md:p-14 rounded-[3rem] border border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.025]"
        >
          {/* Initials avatar */}
          <div
            aria-hidden="true"
            className="mx-auto md:mx-0 w-32 h-32 md:w-44 md:h-44 rounded-[2.5rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white text-4xl md:text-5xl font-black tracking-tighter shadow-2xl shadow-blue-600/25"
          >
            {initials}
          </div>

          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400 flex items-center gap-2 mb-4">
              <User size={13} /> Meet the founder
            </p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tighter leading-tight mb-2">
              {SITE_CONFIG.developerName}
            </h2>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 mb-5">
              <MapPin size={12} /> {SITE_CONFIG.location.city}, {SITE_CONFIG.location.country}
            </p>
            <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 font-medium leading-relaxed mb-8 text-balance">
              An economist (with economics degrees from Copperbelt University) turned
              full-stack developer and automation builder. I build products like
              Convergeo and ZedApply, and help businesses ship web apps and n8n
              workflows that work in the real world.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl font-black text-sm transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] shadow-xl shadow-blue-600/25"
              >
                Start a project
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-200" />
              </Link>
              <a
                href="/company-profile.pdf"
                download
                className="inline-flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 px-8 py-3.5 rounded-2xl font-black text-sm border border-gray-200 dark:border-white/10 transition-all duration-300 hover:border-blue-400/40 hover:text-blue-600 dark:hover:text-blue-400 hover:scale-[1.03] active:scale-[0.97]"
              >
                <Download size={16} />
                Download Profile
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
