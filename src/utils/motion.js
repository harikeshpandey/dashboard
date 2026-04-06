export const easeOut = [0.22, 1, 0.36, 1];

export const listStagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
};

export const fadeUp = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.58,
      ease: easeOut,
    },
  },
};

export const cardHover = {
  y: -6,
  transition: {
    duration: 0.22,
    ease: easeOut,
  },
};

export const modalBackdropVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.24,
      ease: easeOut,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.18,
      ease: easeOut,
    },
  },
};

export const modalCardVariants = {
  hidden: {
    opacity: 0,
    y: 32,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      ease: easeOut,
    },
  },
  exit: {
    opacity: 0,
    y: 18,
    scale: 0.985,
    transition: {
      duration: 0.2,
      ease: easeOut,
    },
  },
};
