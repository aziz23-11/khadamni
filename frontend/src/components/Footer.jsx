import React from "react";

export default function Footer() {
  return (
    <footer id="about-section" className="pb-16">
      <section className="glass-panel rounded-[28px] px-6 sm:px-10 py-8 sm:py-10">
        <div className="dashed-box glass-badge inline-block px-4 py-2 rounded-md mb-8">
          <p className="text-white text-xs sm:text-sm tracking-[0.3em] uppercase">
            About us......
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-10">
          <div>
            <h2 className="font-display text-white text-3xl sm:text-4xl leading-[0.95] mb-6 [text-shadow:0_0_30px_rgba(60,155,255,0.35)]">
              WHO&rsquo;S
              <br />
              BEHIND THIS ?
            </h2>
            <p className="text-white/70 text-sm sm:text-base leading-relaxed">
              <span className="font-bold text-white">KHADAMNI</span> was built by{" "}
              <span className="font-bold text-white">Aziz Bejawi</span> as a final-year
              engineering project (PFE). The idea came from a simple frustration every job
              seeker knows: spending hours applying to offers with no real sense of whether
              your profile is even a good match. KHADAMNI reads your CV and a job offer the
              way a recruiter would, and gives you an honest compatibility score, skill
              breakdown, and feedback in seconds &mdash; so you can apply smarter, not just
              more.
            </p>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-white/50 mb-4">
                Get in touch
              </p>
              <div className="flex flex-col gap-3">
                <a
                  href="mailto:azizbejawi2311@gmail.com"
                  className="text-white text-sm sm:text-base font-semibold hover:text-[#8fd0ff] transition-colors break-all"
                >
                  azizbejawi2311@gmail.com
                </a>
                <a
                  href="tel:+21624442718"
                  className="text-white text-sm sm:text-base font-semibold hover:text-[#8fd0ff] transition-colors"
                >
                  +216 24 442 718
                </a>
              </div>
            </div>

            <p className="text-white/40 text-xs mt-8 sm:mt-0">
              &copy; {new Date().getFullYear()} KHADAMNI. Built by Aziz Bejawi.
            </p>
          </div>
        </div>
      </section>
    </footer>
  );
}
