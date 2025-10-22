import BackgroundField from "./ui/background-field";

const BackgroundDecoration = () => {
  return (
    <>
      {/* Interactive dot field background */}
      <BackgroundField
        variant="hero"
        pulseIntervalMs={10000}
        parallaxStrength={0.03}
        safeZones={[
          { xPct: 10, yPct: 12, wPct: 65, hPct: 50 }, // Hero text and main content area - more generous spacing
        ]}
      />
      
      <div className="fixed inset-0 z-[16] overflow-hidden pointer-events-none">
        {/* Gradient Orbs - Top Right */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-20 right-40 w-[300px] h-[300px] bg-accent/15 rounded-full blur-[100px]" />
        
        {/* Gradient Orbs - Middle Left */}
        <div className="absolute top-1/3 left-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[110px]" />
        <div className="absolute top-1/2 left-20 w-[250px] h-[250px] bg-primary/15 rounded-full blur-[90px] animate-pulse" style={{ animationDelay: '1s' }} />
        
        {/* Gradient Orbs - Bottom Right */}
        <div className="absolute bottom-20 right-10 w-[450px] h-[450px] bg-primary/12 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 w-[350px] h-[350px] bg-accent/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>
    </>
  );
};

export default BackgroundDecoration;
