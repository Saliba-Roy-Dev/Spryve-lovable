import { motion } from "framer-motion";

interface SparkleProps {
  active: boolean;
}

const SparkleEffect = ({ active }: SparkleProps) => {
  const sparkles = [
    { id: 1, size: 4, delay: 0, x: 20, y: -20 },
    { id: 2, size: 3, delay: 0.1, x: -15, y: -25 },
    { id: 3, size: 5, delay: 0.2, x: 30, y: 15 },
    { id: 4, size: 3, delay: 0.15, x: -25, y: 10 },
    { id: 5, size: 4, delay: 0.25, x: 15, y: -30 },
    { id: 6, size: 3, delay: 0.05, x: -20, y: 20 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {active && sparkles.map((sparkle) => (
        <motion.div
          key={sparkle.id}
          className="absolute"
          style={{
            width: sparkle.size,
            height: sparkle.size,
            left: '50%',
            top: '50%',
          }}
          initial={{ 
            opacity: 0, 
            scale: 0,
            x: 0,
            y: 0,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
            x: sparkle.x,
            y: sparkle.y,
          }}
          transition={{
            duration: 0.8,
            delay: sparkle.delay,
            ease: "easeOut",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-full h-full"
          >
            <path
              d="M12 2L14.09 8.26L20 10L14.09 11.74L12 18L9.91 11.74L4 10L9.91 8.26L12 2Z"
              fill="hsl(var(--primary))"
              opacity="0.8"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};

export default SparkleEffect;
