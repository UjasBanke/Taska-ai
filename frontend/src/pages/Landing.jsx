function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center">
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/landing-bg.mp4" type="video/mp4" />
      </video>

      {/* Content */}
      <div className="relative z-10 text-center px-6 py-24">
        <div className="mt-96 flex justify-center gap-4">
          <a href="/signup" className="inline-flex items-center gap-3 px-8 py-3 bg-gradient-to-r from-[#00E5FF] to-[#0077FF] text-white rounded-full shadow-xl hover:scale-105 transform transition">Get Started</a>
          <a href="/login" className="inline-flex items-center gap-3 px-6 py-3 border border-[#0F3B55] text-[#9FF9FF] rounded-full bg-transparent hover:bg-white/3 transition">Login</a>
        </div>
      </div>

    </div>
  )
}

export default Landing