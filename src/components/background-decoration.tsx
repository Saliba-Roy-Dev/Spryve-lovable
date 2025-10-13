const BackgroundDecoration = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Honeycomb Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.08] dark:opacity-[0.12]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="honeycomb" x="0" y="0" width="56" height="100" patternUnits="userSpaceOnUse">
              <path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100" fill="none" stroke="currentColor" strokeWidth="1" className="text-primary"/>
              <path d="M28 0L28 34L0 50L0 84L28 100L56 84L56 50L28 34" fill="none" stroke="currentColor" strokeWidth="1" className="text-accent"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#honeycomb)"/>
        </svg>
      </div>

      {/* Gradient Orbs - Top Right */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute top-20 right-40 w-[300px] h-[300px] bg-accent/25 rounded-full blur-[100px]" />
      
      {/* Gradient Orbs - Middle Left */}
      <div className="absolute top-1/3 left-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[110px]" />
      <div className="absolute top-1/2 left-20 w-[250px] h-[250px] bg-primary/25 rounded-full blur-[90px] animate-pulse" style={{ animationDelay: '1s' }} />
      
      {/* Gradient Orbs - Bottom Right */}
      <div className="absolute bottom-20 right-10 w-[450px] h-[450px] bg-primary/22 rounded-full blur-[130px]" />
      <div className="absolute bottom-0 right-1/4 w-[350px] h-[350px] bg-accent/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      
      {/* Geometric Shapes */}
      <div className="absolute top-1/4 right-1/4 w-32 h-32 border-2 border-primary/20 rounded-lg rotate-45" />
      <div className="absolute bottom-1/3 left-1/3 w-24 h-24 border-2 border-accent/20 rounded-lg rotate-12" />
      
      {/* Additional smaller decorative circles */}
      <div className="absolute top-2/3 right-1/3 w-16 h-16 bg-primary/5 rounded-full blur-xl" />
      <div className="absolute top-1/2 right-1/2 w-20 h-20 bg-accent/5 rounded-full blur-xl" />
      <div className="absolute bottom-1/4 left-1/4 w-24 h-24 bg-primary/5 rounded-full blur-xl" />
    </div>
  );
};

export default BackgroundDecoration;
