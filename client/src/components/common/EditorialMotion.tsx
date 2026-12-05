import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const EASE_ARCHITECTURAL = [0.16, 1, 0.3, 1] as const;

interface SplitTextRevealProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

export const SplitTextReveal: React.FC<SplitTextRevealProps> = ({
  text,
  className = '',
  as = 'h2',
  delay = 0,
  stagger = 0.045,
  immediate = false,
}) => {
  const prefersReduced = useReducedMotion();
  const words = (text || '').split(' ');
  const Tag = motion[as];

  if (prefersReduced) {
    const PlainTag = as;
    return <PlainTag className={className}>{text}</PlainTag>;
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once: true, amount: 0.2 } })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom mr-[0.26em] pt-[0.06em] -mt-[0.06em] pb-[0.24em] -mb-[0.24em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: '120%', opacity: 0 },
              visible: {
                y: '0%',
                opacity: 1,
                transition: {
                  duration: 0.75,
                  ease: EASE_ARCHITECTURAL,
                },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface EyebrowRevealProps {
  text: string;
  className?: string;
  immediate?: boolean;
  light?: boolean;
}

export const EyebrowReveal: React.FC<EyebrowRevealProps> = ({
  text,
  className = '',
  immediate = false,
  light = false,
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <p className={className}>{text}</p>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      {...(immediate
        ? { animate: { opacity: 1, x: 0 } }
        : { whileInView: { opacity: 1, x: 0 }, viewport: { once: true, amount: 0.4 } })}
      transition={{ duration: 0.65, ease: EASE_ARCHITECTURAL }}
      className={`flex items-center gap-3 ${className}`}
    >
      <motion.span
        initial={{ scaleX: 0 }}
        {...(immediate
          ? { animate: { scaleX: 1 } }
          : { whileInView: { scaleX: 1 }, viewport: { once: true, amount: 0.4 } })}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE_ARCHITECTURAL }}
        className={`h-[1px] w-7 origin-left ${light ? 'bg-[#8EB4DA]' : 'bg-[#1E4E79]'}`}
      />
      <span>{text}</span>
    </motion.div>
  );
};

interface EditorialTextFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export const EditorialTextFade: React.FC<EditorialTextFadeProps> = ({
  children,
  className = '',
  delay = 0.15,
  immediate = false,
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 } })}
      transition={{ duration: 0.7, delay, ease: EASE_ARCHITECTURAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ParallaxFrameProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export const ParallaxFrame: React.FC<ParallaxFrameProps> = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? undefined : { opacity: 0, clipPath: 'inset(8% 0% 8% 0%)' }}
      whileInView={prefersReduced ? undefined : { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, ease: EASE_ARCHITECTURAL }}
      className={`relative overflow-hidden bg-[#0D1B2A] ring-1 ring-inset ring-[#162235]/10 ${aspectClass} ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        style={prefersReduced ? undefined : { y, scale: 1.12 }}
        className="w-full h-full object-cover will-change-transform saturate-[0.94] contrast-[1.03]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0D1B2A]/20 via-transparent to-[#8EB4DA]/[0.05]" />
    </motion.div>
  );
};

export const ArchitecturalMarquee: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const items = [
    'Architecture',
    'Turnkey Interiors',
    'Civil Construction',
    'Material Curation',
    'Custom Fabrication',
    'Vastu Consultancy',
    'Project Management',
    'Pune & Maharashtra',
  ];

  return (
    <div className="bg-[#13253B] text-[#F6F7F9]/80 border-y border-[#8EB4DA]/20 py-3.5 overflow-hidden select-none">
      <motion.div
        className="flex whitespace-nowrap gap-10 w-max"
        animate={prefersReduced ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {[...items, ...items].map((label, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-10 text-[11px] uppercase tracking-[0.26em]"
          >
            <span>{label}</span>
            <span className="w-1.5 h-1.5 bg-[#8EB4DA] rotate-45 inline-block" />
          </span>
        ))}
      </motion.div>
    </div>
  );
};
