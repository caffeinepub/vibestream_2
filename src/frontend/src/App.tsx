import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertCircle,
  BookOpen,
  Clapperboard,
  Dumbbell,
  Flame,
  Music2,
  PenLine,
  Play,
  PlusCircle,
  Scissors,
  Search,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Post } from "./backend.d";
import { CreatePostModal } from "./components/CreatePostModal";
import { PostCard } from "./components/PostCard";
import { PostDetailModal } from "./components/PostDetailModal";
import {
  useGetAllPosts,
  useGetPostsByContentType,
  useGetTrendingPosts,
  useSearchPosts,
} from "./hooks/useQueries";

const queryClient = new QueryClient();

const CATEGORIES = [
  { value: null, label: "All", icon: Sparkles },
  { value: "aiAnimation", label: "AI Animation", icon: Wand2 },
  { value: "crafts", label: "Crafts & DIY", icon: Scissors },
  { value: "essays", label: "Essays", icon: PenLine },
  { value: "crochetDesign", label: "Crochet", icon: Sparkles },
  { value: "cinema", label: "Cinema", icon: Clapperboard },
  { value: "sports", label: "Sports", icon: Dumbbell },
  { value: "dance", label: "Dance", icon: Music2 },
  { value: "articles", label: "Articles", icon: BookOpen },
];

type FeedTab = "all" | "trending" | "videos" | "articles";

const SAMPLE_POSTS: Post[] = [
  {
    id: 1n,
    title: "Neon Dreams: Crafting AI Animation with Stable Diffusion",
    author_name: "ArtBot Zero",
    image_url: "/assets/generated/post-ai-animation.dim_800x600.jpg",
    tags: ["ai", "animation", "tutorial"],
    content_type: "image" as unknown as Post["content_type"],
    description:
      "Step-by-step walkthrough of generating stunning animated sequences using Stable Diffusion and ControlNet for fluid motion.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 842n,
    category: "aiAnimation" as unknown as Post["category"],
    comments_count: 67n,
  },
  {
    id: 2n,
    title: "Viral Dance Breakdown: The Griddy & Its Cultural Roots",
    author_name: "GrooveAnalyst",
    image_url: "/assets/generated/post-dance.dim_800x600.jpg",
    tags: ["dance", "culture", "viral"],
    content_type: "image" as unknown as Post["content_type"],
    description:
      "Deep-diving into the history and hip-hop roots behind the most viral dance moves of this decade.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 1203n,
    category: "dance" as unknown as Post["category"],
    comments_count: 134n,
  },
  {
    id: 3n,
    title: "The Art of Crochet Mandalas: Patterns for Beginners to Pros",
    author_name: "YarnWhisperer",
    image_url: "/assets/generated/post-crochet.dim_800x600.jpg",
    tags: ["crochet", "mandala", "pattern"],
    content_type: "image" as unknown as Post["content_type"],
    description:
      "Master circular crochet with these 12 free mandala patterns, from single-color basics to complex rainbow designs.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 567n,
    category: "crochetDesign" as unknown as Post["category"],
    comments_count: 89n,
  },
  {
    id: 4n,
    title: "DIY Paper Flower Wall — Stunning Party Decor on a Budget",
    author_name: "CraftQueen",
    image_url: "/assets/generated/post-crafts.dim_800x600.jpg",
    tags: ["diy", "decor", "paper"],
    content_type: "image" as unknown as Post["content_type"],
    description:
      "Transform any room into a floral fantasy with this complete guide to making giant paper flowers — no experience needed.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 923n,
    category: "crafts" as unknown as Post["category"],
    comments_count: 112n,
  },
  {
    id: 5n,
    title: "Cinema Reborn: How IMAX Changed the Way We Experience Film",
    author_name: "FilmCritic Pro",
    image_url: "/assets/generated/post-cinema.dim_800x600.jpg",
    tags: ["cinema", "imax", "review"],
    content_type: "image" as unknown as Post["content_type"],
    description:
      "From 70mm to laser projection — the complete evolution of immersive cinema formats and what it means for storytelling.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 445n,
    category: "cinema" as unknown as Post["category"],
    comments_count: 58n,
  },
  {
    id: 6n,
    title: "The Biomechanics of a Perfect Free Throw",
    author_name: "CoachZara",
    image_url: "/assets/generated/post-sports.dim_800x600.jpg",
    tags: ["basketball", "biomechanics", "training"],
    content_type: "image" as unknown as Post["content_type"],
    description:
      "Science-backed analysis of why 90% of missed free throws share the same mechanical flaw — and how to fix it in 3 days.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 734n,
    category: "sports" as unknown as Post["category"],
    comments_count: 95n,
  },
  {
    id: 7n,
    title: "The Loneliness Paradox: Why Social Media Makes Us More Isolated",
    author_name: "ThinkDeep",
    image_url: undefined,
    tags: ["psychology", "socialmedia", "essay"],
    content_type: "article" as unknown as Post["content_type"],
    description:
      "An exploration of digital connectivity, parasocial relationships, and the emotional cost of always being online.",
    article_body:
      "We have never been more connected and yet more alone. This is the central paradox of our digital age.\n\nThe algorithm knows your loneliness intimately. It serves you content that triggers just enough emotional response to keep you scrolling, without ever offering the true resolution that real human connection provides.\n\nPsychologists call this 'parasocial addiction' — the compulsive engagement with one-sided relationships with creators who will never know you exist. These relationships feel real to our evolutionarily ancient social brain.\n\nThe way out is not to abandon technology, but to use it as a bridge rather than a destination.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 2108n,
    category: "essays" as unknown as Post["category"],
    comments_count: 203n,
  },
  {
    id: 8n,
    title: "5 Advanced Crochet Stitches That Look Impossible (But Aren't)",
    author_name: "StitchMaster",
    image_url: undefined,
    tags: ["crochet", "advanced", "stitches"],
    content_type: "article" as unknown as Post["content_type"],
    description:
      "The crocodile stitch, Bavarian square, and broomstick lace — mastered with step-by-step photographic guides.",
    article_body:
      "The moment you master the basics of crochet, a whole new universe opens up populated by stitches that look almost too beautiful to be real.\n\nThe Crocodile Stitch creates overlapping scale-like layers that resemble reptile skin. It sounds complex but is built on simple foundation chains.\n\nThe Bavarian Square is the evolution of the classic granny square, featuring layered petals that create a stunning three-dimensional effect.\n\nBroomstick Lace creates elongated loop clusters that produce an ethereal, almost woven appearance that elevates any project from handmade to heirloom.",
    created_at: BigInt(Date.now() * 1_000_000),
    likes: 387n,
    category: "crochetDesign" as unknown as Post["category"],
    comments_count: 44n,
  },
];

function VibeStreamApp() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeFeedTab, setActiveFeedTab] = useState<FeedTab>("all");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const { data: allPosts = [], isLoading, isError } = useGetAllPosts();
  const { data: trendingPosts = [] } = useGetTrendingPosts();
  const { data: videoPosts = [] } = useGetPostsByContentType(
    activeFeedTab === "videos" ? "video" : null,
  );
  const { data: articlePosts = [] } = useGetPostsByContentType(
    activeFeedTab === "articles" ? "article" : null,
  );
  const { data: searchResults = [] } = useSearchPosts(searchQuery);

  const displayedPosts = useMemo(() => {
    if (searchQuery.trim()) {
      return searchResults;
    }
    let base: Post[];
    if (activeFeedTab === "trending") {
      base = trendingPosts.length > 0 ? trendingPosts : allPosts;
    } else if (activeFeedTab === "videos") {
      base =
        videoPosts.length > 0
          ? videoPosts
          : allPosts.filter((p) => {
              const ct =
                typeof p.content_type === "string"
                  ? p.content_type
                  : Object.keys(p.content_type as Record<string, unknown>)[0];
              return ct === "video";
            });
    } else if (activeFeedTab === "articles") {
      base =
        articlePosts.length > 0
          ? articlePosts
          : allPosts.filter((p) => {
              const ct =
                typeof p.content_type === "string"
                  ? p.content_type
                  : Object.keys(p.content_type as Record<string, unknown>)[0];
              return ct === "article";
            });
    } else {
      base = allPosts;
    }

    if (activeCategory) {
      base = base.filter((p) => {
        const key =
          typeof p.category === "string"
            ? p.category
            : Object.keys(p.category as Record<string, unknown>)[0];
        return key === activeCategory;
      });
    }

    if (base.length === 0 && !activeCategory && activeFeedTab === "all") {
      return SAMPLE_POSTS;
    }
    return base;
  }, [
    allPosts,
    trendingPosts,
    videoPosts,
    articlePosts,
    searchResults,
    searchQuery,
    activeCategory,
    activeFeedTab,
  ]);

  const currentYear = new Date().getFullYear();

  const FEED_TABS: { id: FeedTab; label: string; icon: React.ElementType }[] = [
    { id: "all", label: "All", icon: Sparkles },
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "videos", label: "Videos", icon: Play },
    { id: "articles", label: "Articles", icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col mesh-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between py-3 gap-3">
            <div
              className="flex items-center gap-2.5 shrink-0"
              data-ocid="nav.link"
            >
              <img
                src="/assets/generated/vibestream-logo-transparent.dim_120x120.png"
                alt="VibeStream"
                className="w-9 h-9 object-contain"
              />
              <span className="font-display font-extrabold text-xl gradient-text hidden sm:block">
                VibeStream
              </span>
            </div>
            <div className="relative flex-1 max-w-md">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <Input
                data-ocid="nav.search_input"
                placeholder="Search vibes, crafts, films..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 rounded-full bg-muted/60 border-border text-foreground placeholder:text-muted-foreground text-sm h-9 focus:border-primary/50"
              />
            </div>
            <Button
              data-ocid="nav.primary_button"
              onClick={() => setCreateModalOpen(true)}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/80 gap-1.5 shrink-0 h-9 px-4 shadow-glow font-semibold"
            >
              <PlusCircle size={14} />
              <span className="hidden sm:block text-sm">Create</span>
            </Button>
          </div>

          {/* Feed Tabs */}
          <div className="flex items-center gap-1">
            {FEED_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                data-ocid={`nav.${id}.tab`}
                onClick={() => setActiveFeedTab(id)}
                className={`flex items-center gap-1.5 text-sm font-semibold px-4 py-3 border-b-2 transition-all ${
                  activeFeedTab === id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Category filter */}
        <div className="border-t border-border bg-card/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex gap-2 py-2.5 overflow-x-auto no-scrollbar">
              {CATEGORIES.map(({ value, label, icon: Icon }) => (
                <button
                  key={String(value)}
                  type="button"
                  data-ocid="nav.tab"
                  onClick={() => setActiveCategory(value)}
                  className={`shrink-0 flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                    activeCategory === value
                      ? "bg-primary text-primary-foreground shadow-glow"
                      : "bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Icon size={11} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      {!searchQuery && !activeCategory && activeFeedTab === "all" && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative overflow-hidden border-b border-border"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                <Flame size={12} />
                Entertainment Reimagined
              </div>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-foreground leading-none mb-4">
                Ride the <span className="gradient-text">Vibe.</span>
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg max-w-xl leading-relaxed">
                AI animation, dance moves, crochet art, cinema insights, sports
                breakdowns, DIY crafts — all in one electrifying feed.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <Button
                  data-ocid="hero.primary_button"
                  onClick={() => setCreateModalOpen(true)}
                  className="rounded-full bg-primary text-primary-foreground hover:bg-primary/80 gap-2 shadow-glow font-bold px-6"
                >
                  <PlusCircle size={15} /> Share Your Vibe
                </Button>
                <Button
                  data-ocid="hero.secondary_button"
                  variant="outline"
                  onClick={() => setActiveFeedTab("trending")}
                  className="rounded-full border-border text-muted-foreground hover:text-foreground hover:border-primary/40 gap-2 px-6"
                >
                  <TrendingUp size={15} /> Trending
                </Button>
              </div>
            </motion.div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/3 w-48 h-48 bg-accent/8 rounded-full blur-3xl pointer-events-none" />
        </motion.div>
      )}

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {searchQuery.trim() && (
          <div className="mb-5 flex items-center gap-2">
            <h2 className="font-display font-bold text-lg text-foreground">
              Results for <span className="text-primary">"{searchQuery}"</span>
            </h2>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs text-muted-foreground hover:text-foreground bg-muted px-2 py-0.5 rounded-full"
            >
              Clear
            </button>
          </div>
        )}

        {isLoading && (
          <div data-ocid="posts.loading_state" className="masonry-grid">
            {Array.from({ length: 8 }, (_, i) => `sk-${i}`).map((skKey) => (
              <div key={skKey} className="masonry-item">
                <Skeleton className="w-full h-48 rounded-2xl bg-muted" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div
            data-ocid="posts.error_state"
            className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground"
          >
            <AlertCircle size={36} className="text-destructive" />
            <p className="text-sm">
              Failed to load posts. Please try refreshing.
            </p>
          </div>
        )}

        {!isLoading && !isError && (
          <AnimatePresence mode="wait">
            {displayedPosts.length === 0 ? (
              <motion.div
                key="empty"
                data-ocid="posts.empty_state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 gap-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <Flame size={28} className="text-primary" />
                </div>
                <p className="font-display font-bold text-foreground text-xl">
                  No vibes here yet
                </p>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? `No results for "${searchQuery}"`
                    : "Be the first to share something!"}
                </p>
                <Button
                  data-ocid="posts.primary_button"
                  onClick={() => setCreateModalOpen(true)}
                  className="rounded-full bg-primary text-primary-foreground shadow-glow"
                >
                  Start the Vibe
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="masonry-grid"
              >
                {displayedPosts.map((post, i) => (
                  <PostCard
                    key={String(post.id)}
                    post={post}
                    index={i}
                    onClick={() => setSelectedPost(post)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img
                src="/assets/generated/vibestream-logo-transparent.dim_120x120.png"
                alt="VibeStream"
                className="w-6 h-6 object-contain"
              />
              <span className="font-display font-extrabold text-sm gradient-text">
                VibeStream
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs text-muted-foreground">
              <span>AI Animation</span>
              <span>Dance</span>
              <span>Cinema</span>
              <span>Crafts</span>
              <span>Essays</span>
            </div>
            <p className="text-xs text-muted-foreground">
              © {currentYear}. Built with{" "}
              <span className="text-primary">♥</span> using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>

      <PostDetailModal
        post={selectedPost}
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
      />
      <CreatePostModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
      <Toaster richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <VibeStreamApp />
    </QueryClientProvider>
  );
}
