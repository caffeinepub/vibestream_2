import { BookOpen, Film, Heart, MessageCircle, Play } from "lucide-react";
import { motion } from "motion/react";
import type { Post } from "../backend.d";

interface PostCardProps {
  post: Post;
  index: number;
  onClick: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  aiAnimation: "AI Animation",
  crafts: "Crafts & DIY",
  essays: "Essays",
  crochetDesign: "Crochet",
  cinema: "Cinema",
  sports: "Sports",
  dance: "Dance",
  articles: "Articles",
};

const CATEGORY_COLORS: Record<string, string> = {
  aiAnimation: "bg-accent/20 text-accent border-accent/30",
  crafts: "bg-primary/20 text-primary border-primary/30",
  essays: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  crochetDesign: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  cinema: "bg-chart-5/20 text-chart-5 border-chart-5/30",
  sports: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  dance: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  articles: "bg-muted text-muted-foreground border-border",
};

function getCategoryKey(category: unknown): string {
  if (typeof category === "string") return category;
  if (typeof category === "object" && category !== null) {
    return Object.keys(category as Record<string, unknown>)[0] ?? "";
  }
  return "";
}

function getContentTypeKey(ct: unknown): string {
  if (typeof ct === "string") return ct;
  if (typeof ct === "object" && ct !== null) {
    return Object.keys(ct as Record<string, unknown>)[0] ?? "";
  }
  return "";
}

export function PostCard({ post, index, onClick }: PostCardProps) {
  const categoryKey = getCategoryKey(post.category);
  const contentTypeKey = getContentTypeKey(post.content_type);
  const isVideo = contentTypeKey === "video";
  const isArticle = contentTypeKey === "article";
  const categoryLabel = CATEGORY_LABELS[categoryKey] ?? categoryKey;
  const categoryColor =
    CATEGORY_COLORS[categoryKey] ??
    "bg-muted text-muted-foreground border-border";

  return (
    <motion.div
      data-ocid={`post.item.${(index % 12) + 1}`}
      className="masonry-item"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
      whileHover={{ y: -4 }}
    >
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left group relative overflow-hidden rounded-2xl bg-card border border-border shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isVideo ? (
          <div className="relative bg-muted aspect-video flex items-center justify-center overflow-hidden">
            {post.image_url ? (
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <Film size={48} className="text-muted-foreground" />
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-200">
                <Play
                  size={20}
                  className="text-primary-foreground ml-1"
                  fill="currentColor"
                />
              </div>
            </div>
            <div className="absolute top-2 right-2">
              <span className="text-[10px] font-bold bg-background/80 text-primary px-2 py-0.5 rounded-full backdrop-blur-sm">
                VIDEO
              </span>
            </div>
          </div>
        ) : post.image_url ? (
          <div className="relative overflow-hidden">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
              style={{ maxHeight: "320px" }}
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
          </div>
        ) : isArticle ? (
          <div className="relative overflow-hidden h-28 bg-gradient-to-br from-secondary to-muted flex items-center justify-center">
            <BookOpen size={32} className="text-muted-foreground/40" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5" />
          </div>
        ) : null}

        <div className="p-4">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${categoryColor}`}
            >
              {categoryLabel}
            </span>
          </div>
          <h3 className="font-display font-bold text-foreground text-base leading-tight mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>
          <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2 mb-3">
            {post.description}
          </p>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center text-[10px] font-bold text-foreground">
                {post.author_name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs text-muted-foreground truncate max-w-[80px]">
                {post.author_name}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Heart size={11} />
                {String(post.likes)}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageCircle size={11} />
                {String(post.comments_count)}
              </span>
            </div>
          </div>
        </div>
      </button>
    </motion.div>
  );
}
