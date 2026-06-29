const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasourceUrl: "file:./dev.db"
});

async function main() {
  await prisma.story.deleteMany(); // Clear existing stories

  const stories = [
    {
      headline: "The Dawn of General Intelligence: A Paradigm Shift in Human Computing",
      summary: "A major breakthrough in algorithmic reasoning has accelerated the timeline for AGI, prompting global leaders to convene an emergency summit.",
      whyItMatters: "This could redefine global economic structures and human labor within the next decade.",
      sourceName: "Reuters",
      publishedAt: new Date(new Date().getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      estimatedRead: 4,
      category: "TECHNOLOGY",
      industryImpact: "AI, Software, Hardware",
      globalImpact: "Massive shift in geopolitical power regarding AI control.",
      context: "Research institutions have been predicting this milestone since 2020.",
      timeline: JSON.stringify([{ year: 2024, event: "Breakthrough paper published" }, { year: 2026, event: "AGI framework established" }]),
      isTopStory: true,
      imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop"
    },
    {
      headline: "Researchers Discover New Phase of Matter in Quantum Experiment",
      summary: "A team at MIT has observed a previously theoretical state of matter, potentially revolutionizing quantum computing architecture and energy storage.",
      whyItMatters: "Unlocks stable room-temperature quantum computing capabilities.",
      sourceName: "Nature",
      publishedAt: new Date(new Date().getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
      estimatedRead: 6,
      category: "SCIENCE",
      isTopStory: false
    },
    {
      headline: "Global Ocean Treaty Ratified: A Historic Step for Marine Conservation",
      summary: "Over 100 nations have formally agreed to protect 30% of the world's oceans by 2030, establishing vast marine sanctuaries.",
      whyItMatters: "Critical for biodiversity preservation and climate regulation.",
      sourceName: "BBC",
      publishedAt: new Date(new Date().getTime() - 12 * 60 * 60 * 1000), // 12 hours ago
      estimatedRead: 5,
      category: "WORLD",
      isTopStory: false
    },
    {
      headline: "Next-Gen VR Rig Hits the Market, Blurring Reality Lines",
      summary: "The much-anticipated neural-link VR headset has finally shipped to consumers, offering unprecedented immersion.",
      whyItMatters: "Sets a new standard for human-computer interfaces and the entertainment industry.",
      sourceName: "IGN",
      publishedAt: new Date(new Date().getTime() - 24 * 60 * 60 * 1000), // 1 day ago
      estimatedRead: 3,
      category: "GAMING",
      isTopStory: false
    },
    {
      headline: "SpaceX Announces First Crewed Mission to Mars Surface",
      summary: "The aerospace company confirms the launch window for the maiden voyage of the Starship fleet carrying human explorers.",
      whyItMatters: "The first step toward becoming a multi-planetary species.",
      sourceName: "Space.com",
      publishedAt: new Date(new Date().getTime() - 48 * 60 * 60 * 1000), // 2 days ago
      estimatedRead: 7,
      category: "SCIENCE",
      isTopStory: false
    }
  ];

  for (const story of stories) {
    await prisma.story.create({ data: story });
  }

  console.log("Database seeded successfully with premium content.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
