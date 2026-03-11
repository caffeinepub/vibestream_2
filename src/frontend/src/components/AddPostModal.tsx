import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreatePost } from "../hooks/useQueries";

const CATEGORIES = [
  { value: "wildlifeProtection", label: "Wildlife Protection" },
  { value: "animalCaretaking", label: "Animal Caretaking" },
  { value: "diyIdeas", label: "DIY Ideas" },
  { value: "petCare", label: "Pet Care" },
  { value: "conservation", label: "Conservation" },
];

interface AddPostModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddPostModal({ open, onClose }: AddPostModalProps) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    imageUrl: "",
    tags: "",
    authorName: "",
  });

  const createPost = useCreatePost();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.title ||
      !form.description ||
      !form.category ||
      !form.authorName
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    createPost.mutate(
      {
        title: form.title,
        description: form.description,
        image_url:
          form.imageUrl || `https://picsum.photos/seed/${Date.now()}/800/600`,
        category: form.category,
        content_type: "image",
        tags,
        author_name: form.authorName,
      },
      {
        onSuccess: () => {
          toast.success("Post shared with the community!");
          setForm({
            title: "",
            description: "",
            category: "",
            imageUrl: "",
            tags: "",
            authorName: "",
          });
          onClose();
        },
        onError: () => {
          toast.error("Failed to create post. Please try again.");
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        data-ocid="addpost.dialog"
        className="max-w-lg rounded-3xl"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-foreground">
            Share with the Community 🌿
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-sm font-semibold">
              Title *
            </Label>
            <Input
              data-ocid="addpost.input"
              id="title"
              placeholder="e.g. How I built a bee hotel from recycled wood"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-sm font-semibold">
              Description *
            </Label>
            <Textarea
              data-ocid="addpost.textarea"
              id="description"
              placeholder="Share your story, tips, or experience..."
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              rows={4}
              className="rounded-xl resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Category *</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}
              >
                <SelectTrigger
                  data-ocid="addpost.select"
                  className="rounded-xl"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="author" className="text-sm font-semibold">
                Your Name *
              </Label>
              <Input
                data-ocid="addpost.author_input"
                id="author"
                placeholder="e.g. Jane Doe"
                value={form.authorName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, authorName: e.target.value }))
                }
                className="rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="imageUrl"
              className="text-sm font-semibold flex items-center gap-1.5"
            >
              <ImagePlus size={14} /> Image URL
            </Label>
            <Input
              data-ocid="addpost.image_input"
              id="imageUrl"
              placeholder="https://... (leave blank for auto-image)"
              value={form.imageUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, imageUrl: e.target.value }))
              }
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tags" className="text-sm font-semibold">
              Tags
            </Label>
            <Input
              data-ocid="addpost.tags_input"
              id="tags"
              placeholder="wildlife, rescue, DIY (comma-separated)"
              value={form.tags}
              onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
              className="rounded-xl"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              data-ocid="addpost.cancel_button"
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              data-ocid="addpost.submit_button"
              type="submit"
              disabled={createPost.isPending}
              className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {createPost.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sharing...
                </>
              ) : (
                "Share Post 🌿"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
