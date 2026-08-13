export interface Topic {
  id: string;
  title: string;
  category: string;
  emoji: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  color: string;
}

export const CATEGORIES = ["All", "Science", "Technology", "History", "Health"] as const;

export const TOPICS: Topic[] = [
  {
    id: "photosynthesis",
    title: "How Photosynthesis Works",
    category: "Science",
    emoji: "🌱",
    difficulty: "Beginner",
    duration: "~8 min",
    color: "from-accent-lime/20 to-accent-cyan/10",
  },
  {
    id: "quantum",
    title: "Quantum Computing Basics",
    category: "Technology",
    emoji: "⚛️",
    difficulty: "Advanced",
    duration: "~12 min",
    color: "from-accent-violet/20 to-accent-pink/10",
  },
  {
    id: "crispr",
    title: "CRISPR Gene Editing Explained",
    category: "Science",
    emoji: "🧬",
    difficulty: "Intermediate",
    duration: "~10 min",
    color: "from-accent-pink/20 to-accent-violet/10",
  },
  {
    id: "financial-crisis",
    title: "The 2008 Financial Crisis",
    category: "History",
    emoji: "📉",
    difficulty: "Intermediate",
    duration: "~10 min",
    color: "from-accent-orange/20 to-accent-pink/10",
  },
  {
    id: "relativity",
    title: "Theory of Relativity",
    category: "Science",
    emoji: "🌌",
    difficulty: "Advanced",
    duration: "~12 min",
    color: "from-accent-violet/20 to-accent-cyan/10",
  },
  {
    id: "renewable",
    title: "Renewable Energy Today",
    category: "Technology",
    emoji: "☀️",
    difficulty: "Beginner",
    duration: "~8 min",
    color: "from-accent-lime/20 to-accent-orange/10",
  },
  {
    id: "immune",
    title: "How Your Immune System Fights",
    category: "Health",
    emoji: "🛡️",
    difficulty: "Beginner",
    duration: "~8 min",
    color: "from-accent-cyan/20 to-accent-lime/10",
  },
  {
    id: "renaissance",
    title: "The Renaissance Period",
    category: "History",
    emoji: "🎨",
    difficulty: "Beginner",
    duration: "~8 min",
    color: "from-accent-orange/20 to-accent-lime/10",
  },
];

export const DIFFICULTY_COLORS: Record<Topic["difficulty"], string> = {
  Beginner: "bg-accent-lime/15 text-accent-lime",
  Intermediate: "bg-accent-cyan/15 text-accent-cyan",
  Advanced: "bg-accent-pink/15 text-accent-pink",
};
