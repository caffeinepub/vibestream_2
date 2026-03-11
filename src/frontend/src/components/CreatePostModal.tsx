import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, FileText, Film, Image, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useCreatePost } from "../hooks/useQueries";

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
}

type ContentTypeChoice = "image" | "video" | "article";

const CATEGORIES = [
  { value: "aiAnimation", label: "AI Animation" },
  { value: "crafts", label: "Crafts & DIY" },
  { value: "essays", label: "Essays" },
  { value: "crochetDesign", label: "Crochet Design" },
  { value: "cinema", label: "Cinema" },
  { value: "sports", label: "Sports" },
  { value: "dance", label: "Dance" },
  { value: "articles", label: "Articles" },
];

export function CreatePostModal({ open, onClose }: CreatePostModalProps) {
  const [step, setStep] = useState<"type" | "form">("type");
  const [contentType, setContentType] = useState<ContentTypeChoice | null>(
    null,
  );
  const [title, setTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [articleBody, setArticleBody] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createPost = useCreatePost();

  const reset = () => {
    setStep("type");
    setContentType(null);
    setTitle("");
    setAuthorName("");
    setDescription("");
    setCategory("");
    setTags("");
    setImageUrl("");
    setArticleBody("");
    setVideoFile(null);
    setUploadProgress(0);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleTypeSelect = (type: ContentTypeChoice) => {
    setContentType(type);
    setStep("form");
  };

  const handleSubmit = async () => {
    if (
      !contentType ||
      !title.trim() ||
      !authorName.trim() ||
      !category ||
      !description.trim()
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    try {
      let videoBlob: ExternalBlob | undefined;
      if (contentType === "video" && videoFile) {
        const bytes = new Uint8Array(await videoFile.arrayBuffer());
        videoBlob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
          setUploadProgress(pct),
        );
      }
      await createPost.mutateAsync({
        title: title.trim(),
        author_name: authorName.trim(),
        description: description.trim(),
        category,
        content_type: contentType,
        tags: tagList,
        image_url: imageUrl.trim() || undefined,
        video_blob: videoBlob,
        article_body:
          contentType === "article" ? articleBody.trim() : undefined,
      });
      toast.success("Post created!");
      handleClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create post");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        data-ocid="create.dialog"
        className="max-w-2xl w-full bg-card border-border p-0 overflow-hidden max-h-[90vh] flex flex-col"
      >
        <DialogHeader className="p-5 pb-0 shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="font-display font-bold text-lg text-foreground">
              {step === "type"
                ? "Create New Post"
                : `New ${contentType ? contentType.charAt(0).toUpperCase() + contentType.slice(1) : ""} Post`}
            </DialogTitle>
            <button
              type="button"
              data-ocid="create.close_button"
              onClick={handleClose}
              className="rounded-full p-1.5 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            >
              <X size={16} />
            </button>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-auto">
          <div className="p-5 pt-4">
            {step === "type" && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground mb-4">
                  What kind of content are you sharing?
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      {
                        type: "image" as ContentTypeChoice,
                        icon: Image,
                        label: "Image",
                        desc: "Photo or artwork",
                        color: "from-primary/20 to-primary/5",
                      },
                      {
                        type: "video" as ContentTypeChoice,
                        icon: Film,
                        label: "Video",
                        desc: "Upload a video",
                        color: "from-accent/20 to-accent/5",
                      },
                      {
                        type: "article" as ContentTypeChoice,
                        icon: FileText,
                        label: "Article",
                        desc: "Write an essay or post",
                        color: "from-chart-3/20 to-chart-3/5",
                      },
                    ] as const
                  ).map(({ type, icon: Icon, label, desc, color }) => (
                    <button
                      key={type}
                      type="button"
                      data-ocid={`create.${type}.button`}
                      onClick={() => handleTypeSelect(type)}
                      className={`flex flex-col items-center gap-3 p-5 rounded-2xl border border-border bg-gradient-to-b ${color} hover:border-primary/40 hover:scale-105 transition-all text-center group`}
                    >
                      <Icon
                        size={28}
                        className="text-muted-foreground group-hover:text-foreground transition-colors"
                      />
                      <div>
                        <p className="font-display font-bold text-sm text-foreground">
                          {label}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {desc}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === "form" && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setStep("type")}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back
                </button>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1.5">
                    <Label
                      htmlFor="post-title"
                      className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      Title *
                    </Label>
                    <Input
                      id="post-title"
                      data-ocid="create.input"
                      placeholder="Give your post a compelling title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="author-name"
                      className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      Author *
                    </Label>
                    <Input
                      id="author-name"
                      data-ocid="create.author.input"
                      placeholder="Your name"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Category *
                    </Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger
                        data-ocid="create.select"
                        className="bg-background border-border text-foreground"
                      >
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {CATEGORIES.map((cat) => (
                          <SelectItem
                            key={cat.value}
                            value={cat.value}
                            className="text-foreground"
                          >
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <Label
                      htmlFor="post-desc"
                      className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      Description *
                    </Label>
                    <Textarea
                      id="post-desc"
                      data-ocid="create.textarea"
                      placeholder="Brief description..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={2}
                      className="bg-background border-border text-foreground placeholder:text-muted-foreground resize-none text-sm"
                    />
                  </div>
                  {contentType === "image" && (
                    <div className="col-span-2 space-y-1.5">
                      <Label
                        htmlFor="image-url"
                        className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        Image URL
                      </Label>
                      <Input
                        id="image-url"
                        data-ocid="create.image.input"
                        placeholder="https://example.com/image.jpg"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  )}
                  {contentType === "video" && (
                    <div className="col-span-2 space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Video File
                      </Label>
                      <button
                        type="button"
                        data-ocid="create.dropzone"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all"
                      >
                        {videoFile ? (
                          <div className="flex items-center justify-center gap-2 text-sm text-foreground">
                            <CheckCircle size={16} className="text-primary" />
                            <span className="truncate max-w-xs">
                              {videoFile.name}
                            </span>
                          </div>
                        ) : (
                          <>
                            <Upload
                              size={24}
                              className="text-muted-foreground mx-auto mb-2"
                            />
                            <p className="text-sm text-muted-foreground">
                              Click to upload video
                            </p>
                            <p className="text-xs text-muted-foreground/60 mt-1">
                              MP4, MOV, AVI, WebM
                            </p>
                          </>
                        )}
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        className="hidden"
                        data-ocid="create.upload_button"
                        onChange={(e) =>
                          setVideoFile(e.target.files?.[0] ?? null)
                        }
                      />
                      {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="space-y-1">
                          <Progress value={uploadProgress} className="h-1.5" />
                          <p className="text-xs text-muted-foreground text-right">
                            {uploadProgress}%
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  {contentType === "article" && (
                    <div className="col-span-2 space-y-1.5">
                      <Label
                        htmlFor="article-body"
                        className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        Article Body *
                      </Label>
                      <Textarea
                        id="article-body"
                        data-ocid="create.article.editor"
                        placeholder="Write your full article here..."
                        value={articleBody}
                        onChange={(e) => setArticleBody(e.target.value)}
                        rows={10}
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground text-sm resize-none leading-relaxed"
                      />
                    </div>
                  )}
                  <div className="col-span-2 space-y-1.5">
                    <Label
                      htmlFor="post-tags"
                      className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      Tags (comma separated)
                    </Label>
                    <Input
                      id="post-tags"
                      data-ocid="create.tags.input"
                      placeholder="dance, tutorial, beginner"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button
                    data-ocid="create.cancel_button"
                    variant="outline"
                    onClick={handleClose}
                    className="flex-1 border-border text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    data-ocid="create.submit_button"
                    onClick={handleSubmit}
                    disabled={createPost.isPending}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
                  >
                    {createPost.isPending ? "Publishing..." : "Publish Post"}
                  </Button>
                </div>
                {createPost.isPending && (
                  <div
                    data-ocid="create.loading_state"
                    className="text-center text-xs text-muted-foreground"
                  >
                    {uploadProgress > 0
                      ? `Uploading ${uploadProgress}%...`
                      : "Publishing..."}
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
