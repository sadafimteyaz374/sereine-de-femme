import React from 'react';
import { Link } from 'react-router-dom';

export default function Responsibility() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-cream via-white to-white text-brand-ink px-6 py-12 md:py-20 overflow-hidden">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-20">
          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-brand-gold-light border border-brand-gold/40 bg-brand-ink text-white px-4 py-1.5 rounded-full shadow-sm">
            Our Commitment
          </span>
          <h1 className="text-4xl md:text-6xl font-brand-serif font-semibold tracking-tight mt-4 mb-4 text-brand-ink">
            Sustaining Our <span className="bg-gradient-to-r from-brand-gold to-brand-rose bg-clip-text text-transparent">Future</span>
          </h1>
          <div className="w-24 h-0.5 bg-gradient-to-r from-brand-gold to-brand-rose mx-auto rounded-full"></div>
          <p className="text-zinc-600 mt-4 text-base md:text-lg max-w-xl mx-auto">
            Creating timeless pieces with conscious choices, ethical practices, and deep respect for our planet.
          </p>
        </div>

        {/* Intro Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
          <div className="space-y-6">
            <h2 className="text-3xl font-brand-serif font-bold text-brand-ink leading-snug">
              Beauty Without Compromise ✨
            </h2>
            <p className="text-zinc-600 leading-relaxed text-base">
              At Sereine De Femme, we believe true luxury shouldn't cost the earth. Every step of our creation process—from raw material sourcing to final packaging—is guided by responsibility and care.
            </p>
            <p className="text-zinc-600 leading-relaxed text-base">
              We work closely with ethical partners to ensure fair wages, safe working environments, and environmentally friendly production methods.
            </p>
          </div>

          <div className="bg-white border border-zinc-200/80 h-80 rounded-2xl shadow-xl overflow-hidden flex items-center justify-center p-8 bg-gradient-to-br from-brand-cream/60 to-white">
            <div className="text-center">
              <span className="text-4xl">🌍</span>
              <h4 className="font-brand-serif font-bold text-brand-ink mt-3 text-lg">Conscious Luxury</h4>
              <p className="text-zinc-500 text-sm mt-1">Ethically sourced, sustainably crafted.</p>
            </div>
          </div>
        </div>

        {/* Pillars of Responsibility */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-brand-serif font-bold text-brand-ink">Our Core Pillars</h3>
            <p className="text-zinc-500 text-sm mt-1">How we put our values into action everyday</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition duration-300 group">
              <div className="w-12 h-12 bg-brand-cream text-brand-gold rounded-xl flex items-center justify-center text-xl font-bold mb-6 group-hover:bg-brand-ink group-hover:text-brand-gold transition">
                ♻️
              </div>
              <h4 className="font-brand-serif font-bold text-lg mb-2 text-brand-ink">Eco-Friendly Packaging</h4>
              <p className="text-zinc-600 text-sm leading-relaxed">
                Our packaging materials are 100% recyclable, minimizing waste while keeping your unboxing experience magical.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition duration-300 group">
              <div className="w-12 h-12 bg-brand-cream text-brand-gold rounded-xl flex items-center justify-center text-xl font-bold mb-6 group-hover:bg-brand-ink group-hover:text-brand-gold transition">
                🤝
              </div>
              <h4 className="font-brand-serif font-bold text-lg mb-2 text-brand-ink">Fair & Ethical Labor</h4>
              <p className="text-zinc-600 text-sm leading-relaxed">
                We partner only with artisans and workshops that guarantee fair compensation, safety, and respect for all workers.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition duration-300 group">
              <div className="w-12 h-12 bg-brand-cream text-brand-gold rounded-xl flex items-center justify-center text-xl font-bold mb-6 group-hover:bg-brand-ink group-hover:text-brand-gold transition">
                🌱
              </div>
              <h4 className="font-brand-serif font-bold text-lg mb-2 text-brand-ink">Sustainable Sourcing</h4>
              <p className="text-zinc-600 text-sm leading-relaxed">
                Materials are carefully selected to reduce environmental footprints and promote long-lasting durability.
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-brand-ink text-white rounded-3xl p-10 md:p-14 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute -left-20 -top-20 w-64 h-64 bg-brand-gold rounded-full blur-3xl opacity-10"></div>
          
          <h2 className="text-3xl md:text-4xl font-brand-serif font-extrabold mb-4 relative z-10">Join Us on Our Journey</h2>
          <p className="text-zinc-300 mb-8 max-w-lg mx-auto relative z-10 text-sm md:text-base">
            Every choice you make with us supports a more sustainable and conscious future.
          </p>
          <Link 
            to="/" 
            className="inline-block bg-brand-gold text-brand-ink px-8 py-3.5 rounded-xl font-semibold shadow-md hover:bg-white hover:scale-105 transition transform duration-200 relative z-10"
          >
            Explore Conscious Styles
          </Link>
        </div>

      </div>
    </div>
  );
}