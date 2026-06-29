export type Category = "WORLD" | "NATION" | "SCIENCE & TECHNOLOGY" | "SPORTS & GAMES" | "BUSINESS" | "HISTORY";

export interface Story {
  id: string;
  headline: string;
  summary: string;
  whyItMatters: string;
  sourceName: string;
  publishedAt: string;
  estimatedRead: number;
  category: Category;
  imageUrl?: string;
  sourceUrl?: string;
  isTopStory?: boolean;
  timeline?: { time: string; event: string; isCurrent?: boolean }[];
}

export const mockStories: Story[] = [
  {
    id: "1",
    headline: "The Dawn of General Intelligence: A Paradigm Shift in Human Computing",
    summary: "A major breakthrough in algorithmic reasoning has accelerated the timeline for AGI, prompting global leaders to convene an emergency summit in Geneva to discuss the economic and philosophical implications.",
    whyItMatters: "This could redefine global economic structures and human labor within the next decade.",
    sourceName: "Reuters",
    publishedAt: "2 hours ago",
    estimatedRead: 4,
    category: "SCIENCE & TECHNOLOGY",
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    isTopStory: true,
  },
  {
    id: "2",
    headline: "Researchers Discover New Phase of Matter in Quantum Experiment",
    summary: "A team at MIT has observed a previously theoretical state of matter, potentially revolutionizing quantum computing architecture and energy storage.",
    whyItMatters: "Unlocks stable room-temperature quantum computing capabilities.",
    sourceName: "Nature",
    publishedAt: "4 hours ago",
    estimatedRead: 6,
    category: "SCIENCE & TECHNOLOGY",
  },
  {
    id: "3",
    headline: "Global Ocean Treaty Ratified: A Historic Step for Marine Conservation",
    summary: "Over 100 nations have formally agreed to protect 30% of the world's oceans by 2030, establishing vast marine sanctuaries.",
    whyItMatters: "Critical for biodiversity preservation and climate regulation.",
    sourceName: "BBC",
    publishedAt: "12 hours ago",
    estimatedRead: 5,
    category: "WORLD",
  },
  {
    id: "4",
    headline: "Next-Gen VR Rig Hits the Market, Blurring Reality Lines",
    summary: "The much-anticipated neural-link VR headset has finally shipped to consumers, offering unprecedented immersion.",
    whyItMatters: "Sets a new standard for human-computer interfaces and the entertainment industry.",
    sourceName: "IGN",
    publishedAt: "1 day ago",
    estimatedRead: 3,
    category: "SPORTS & GAMES",
  },
  {
    id: "5",
    headline: "SpaceX Announces First Crewed Mission to Mars Surface",
    summary: "The aerospace company confirms the launch window for the maiden voyage of the Starship fleet carrying human explorers.",
    whyItMatters: "The first step toward becoming a multi-planetary species.",
    sourceName: "Space.com",
    publishedAt: "2 days ago",
    estimatedRead: 7,
    category: "SCIENCE & TECHNOLOGY",
  },
  {
    id: "6",
    headline: "AI Models Now Writing Production-Ready Code Autonomously",
    summary: "Leading tech firms confirm their latest internal tools can write, test, and deploy entire feature sets without human intervention.",
    whyItMatters: "Fundamentally changes the role of software engineers from writers to reviewers.",
    sourceName: "TechCrunch",
    publishedAt: "1 hour ago",
    estimatedRead: 4,
    category: "SCIENCE & TECHNOLOGY",
  },
  {
    id: "7",
    headline: "E-Sports recognized as official Olympic event for upcoming games",
    summary: "The IOC has officially added major competitive titles to the Olympic roster.",
    whyItMatters: "Validates digital sports on the world's largest traditional athletic stage.",
    sourceName: "Polygon",
    publishedAt: "3 hours ago",
    estimatedRead: 3,
    category: "SPORTS & GAMES",
  }
];
