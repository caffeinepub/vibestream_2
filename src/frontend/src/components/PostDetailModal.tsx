import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Heart, MessageCircle, Send, User, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Post } from "../backend.d";
import {
  useAddComment,
  useGetCommentsByPost,
  useLikePost,
} from "../hooks/useQueries";

interface PostDetailModalProps {
  post: Post | null;
  open: boolean;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  aiAnimation: "AI Animation",
  crafts: "Crafts & DIY",
  essays: "Essays",
  crochetDesign: "Crochet Design",
  cinema: "Cinema",
  sports: "Sports",
  dance: "Dance",
  articles: "Articles",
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

function formatDate(timestamp: bigint): string {
  try {
    const ms = Number(timestamp / 1_000_000n);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

export function PostDetailModal({ post, open, onClose }: PostDetailModalProps) {
  const [commentName, setCommentName] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [liked, setLiked] = useState(false);

  const { data: comments = [], isLoading: commentsLoading } =
    useGetCommentsByPost(post?.id ?? null);
  const likeMutation = useLikePost();
  const addCommentMutation = useAddComment();

  if (!post) return null;

  const categoryKey = getCategoryKey(post.category);
  const contentTypeKey = getContentTypeKey(post.content_type);
  const isVideo = contentTypeKey === "video";
  const isArticle = contentTypeKey === "article";
  const videoUrl =
    isVideo && post.video_blob ? post.video_blob.getDirectURL() : null;

  const handleLike = async () => {
    if (liked) return;
    try {
      await likeMutation.mutateAsync(post.id);
      setLiked(true);
      toast.success("Liked!");
    } catch {
      toast.error("Failed to like");
    }
  };

  const handleAddComment = async () => {
    if (!commentName.trim() || !commentBody.trim()) {
      toast.error("Please fill in your name and comment");
      return;
    }
    try {
      await addCommentMutation.mutateAsync({
        postId: post.id,
        authorName: commentName.trim(),
        body: commentBody.trim(),
      });
      setCommentName("");
      setCommentBody("");
      toast.success("Comment added!");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        data-ocid="post.dialog"
        className="max-w-4xl w-full p-0 bg-card border-border overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="flex items-start justify-between p-5 pb-0 shrink-0">
          <div className="flex-1 pr-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                {CATEGORY_LABELS[categoryKey] ?? categoryKey}
              </span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                {contentTypeKey}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl text-foreground leading-tight">
              {post.title}
            </h2>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <User size={11} />
                {post.author_name}
              </span>
              {post.created_at ? (
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {formatDate(post.created_at)}
                </span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            data-ocid="post.close_button"
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            <X size={16} />
          </button>
        </div>

        <ScrollArea className="flex-1 overflow-auto">
          <div className="p-5 pt-4 space-y-5">
            {isVideo && videoUrl && (
              <div className="rounded-xl overflow-hidden bg-black">
                <video
                  src={videoUrl}
                  controls
                  className="w-full max-h-96 object-contain"
                  data-ocid="post.canvas_target"
                >
                  <track kind="captions" />
                </video>
              </div>
            )}
            {!isVideo && post.image_url && (
              <div className="rounded-xl overflow-hidden">
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="w-full object-cover rounded-xl"
                />
              </div>
            )}
            <p className="text-muted-foreground text-sm leading-relaxed">
              {post.description}
            </p>
            {isArticle && post.article_body && (
              <div className="space-y-3">
                {post.article_body
                  .split("\n")
                  .filter((p) => p.trim())
                  .map((para) =>
                    para.trim() ? (
                      <p
                        key={para.slice(0, 40)}
                        className="text-sm text-foreground/85 leading-relaxed"
                      >
                        {para}
                      </p>
                    ) : null,
                  )}
              </div>
            )}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-md"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-4 pt-1">
              <button
                type="button"
                data-ocid="post.toggle"
                onClick={handleLike}
                disabled={liked || likeMutation.isPending}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                  liked
                    ? "bg-primary/20 border-primary/30 text-primary"
                    : "bg-muted border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30"
                }`}
              >
                <Heart size={14} fill={liked ? "currentColor" : "none"} />
                {String(liked ? post.likes + 1n : post.likes)} Likes
              </button>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MessageCircle size={14} />
                {String(post.comments_count)} Comments
              </span>
            </div>
            <Separator className="bg-border" />
            <div>
              <h3 className="font-display font-bold text-sm text-foreground mb-3">
                Comments
              </h3>
              <div className="space-y-2.5 mb-5 bg-muted/30 rounded-xl p-4 border border-border">
                <Input
                  data-ocid="comment.input"
                  placeholder="Your name"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground h-9 text-sm"
                />
                <Textarea
                  data-ocid="comment.textarea"
                  placeholder="Write a comment..."
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  rows={2}
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground text-sm resize-none"
                />
                <Button
                  data-ocid="comment.submit_button"
                  onClick={handleAddComment}
                  disabled={addCommentMutation.isPending}
                  size="sm"
                  className="bg-primary text-primary-foreground hover:bg-primary/80 rounded-full gap-1.5"
                >
                  <Send size={12} />
                  {addCommentMutation.isPending ? "Posting..." : "Post Comment"}
                </Button>
              </div>
              {commentsLoading ? (
                <div data-ocid="comments.loading_state" className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex gap-3">
                      <Skeleton className="w-8 h-8 rounded-full bg-muted" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3 w-24 bg-muted" />
                        <Skeleton className="h-8 w-full bg-muted" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : comments.length === 0 ? (
                <p
                  data-ocid="comments.empty_state"
                  className="text-sm text-muted-foreground text-center py-6"
                >
                  No comments yet. Be the first!
                </p>
              ) : (
                <div className="space-y-3">
                  {comments.map((comment, i) => (
                    <div
                      key={String(comment.id)}
                      data-ocid={`comment.item.${i + 1}`}
                      className="flex gap-3"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center text-xs font-bold text-foreground shrink-0">
                        {comment.author_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 bg-muted/30 rounded-xl px-3 py-2.5 border border-border">
                        <p className="text-xs font-semibold text-foreground mb-0.5">
                          {comment.author_name}
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {comment.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
