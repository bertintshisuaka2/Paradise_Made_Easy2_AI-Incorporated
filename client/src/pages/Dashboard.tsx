import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { MessageSquare, Palmtree, Send, Image as ImageIcon, X, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useRef } from "react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

function CommentsSection({ postId, isExpanded, onToggle }: { postId: number; isExpanded: boolean; onToggle: () => void }) {
  const { isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState("");
  const { data: comments, refetch: refetchComments } = trpc.comments.list.useQuery({ postId });
  const createComment = trpc.comments.create.useMutation({
    onSuccess: () => {
      refetchComments();
      setCommentText("");
      toast.success("Comment added!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add comment");
    },
  });

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuthenticated) {
      toast.error("Please sign in to comment");
      return;
    }
    createComment.mutate({ postId, content: commentText });
  };

  const commentCount = comments?.length || 0;

  return (
    <div className="border-t pt-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggle}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
      >
        <MessageSquare className="h-4 w-4" />
        {commentCount} {commentCount === 1 ? "Comment" : "Comments"}
        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </Button>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {/* Comment Input */}
          {isAuthenticated ? (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <Textarea
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="min-h-20 resize-none flex-1"
              />
              <Button type="submit" disabled={!commentText.trim() || createComment.isPending} size="sm">
                {createComment.isPending ? "Posting..." : "Post"}
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">Sign in to comment</p>
          )}

          {/* Comments List */}
          {comments && comments.length > 0 ? (
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="bg-muted/30 rounded-lg p-3">
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-sm">{comment.userName || "Anonymous"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(comment.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{comment.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No comments yet. Be the first to comment!</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const tripId = id ? parseInt(id, 10) : 0;
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Early return if no valid trip ID
  if (!id || tripId <= 0 || isNaN(tripId)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">Invalid trip ID</p>
          <Link href="/">
            <Button className="mt-4">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }
  const [newPost, setNewPost] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});

  const { data: trip } = trpc.trips.getById.useQuery(
    { id: tripId },
    { enabled: tripId > 0 && !isNaN(tripId) }
  );
  const { data: posts, refetch: refetchPosts } = trpc.posts.list.useQuery(
    { tripId },
    { enabled: tripId > 0 && !isNaN(tripId) }
  );
  const uploadImage = trpc.posts.uploadImage.useMutation();
  const createPost = trpc.posts.create.useMutation({
    onSuccess: () => {
      refetchPosts();
      setNewPost("");
      setSelectedImage(null);
      setImageFile(null);
      toast.success("Post created successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create post");
    },
  });

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    if (!isAuthenticated) {
      toast.error("Please sign in to post");
      return;
    }

    try {
      let imageUrl: string | undefined;
      
      if (imageFile) {
        setIsUploading(true);
        const reader = new FileReader();
        reader.readAsDataURL(imageFile);
        await new Promise((resolve) => {
          reader.onloadend = resolve;
        });
        const base64Data = (reader.result as string).split(",")[1];
        const result = await uploadImage.mutateAsync({
          fileName: imageFile.name,
          fileType: imageFile.type,
          base64Data,
        });
        imageUrl = result.url;
        setIsUploading(false);
      }

      createPost.mutate({ tripId, content: newPost, imageUrl });
    } catch (error) {
      setIsUploading(false);
      toast.error("Failed to upload image");
    }
  };

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <Palmtree className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">{APP_TITLE}</h1>
            </div>
          </Link>
          <nav className="flex items-center gap-4">
            {!authLoading && (
              <>
                {isAuthenticated ? (
                  <>
                    <Link href="/">
                      <Button variant="ghost">Home</Button>
                    </Link>
                    <Link href={`/trip/${tripId}`}>
                      <Button variant="ghost">Back to Trip</Button>
                    </Link>
                  </>
                ) : (
                  <a href={getLoginUrl()}>
                    <Button>Sign In</Button>
                  </a>
                )}
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 flex-1">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Trip Info */}
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl">{trip.title} Dashboard</CardTitle>
              <CardDescription>Share your experiences and connect with fellow travelers</CardDescription>
            </CardHeader>
          </Card>

          {/* Post Form */}
          {isAuthenticated ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Share Your Thoughts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitPost} className="space-y-4">
                  <Textarea
                    placeholder="What's on your mind about this trip?"
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    className="min-h-24 resize-none"
                  />
                  
                  {selectedImage && (
                    <div className="relative inline-block">
                      <img
                        src={selectedImage}
                        alt="Preview"
                        className="max-h-48 rounded-lg border-2 border-border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      id="image-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Add Photo
                    </Button>
                    <Button
                      type="submit"
                      disabled={!newPost.trim() || createPost.isPending || isUploading}
                      className="flex-1"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {isUploading ? "Uploading..." : createPost.isPending ? "Posting..." : "Post"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-muted/50">
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground mb-4">Sign in to share your thoughts and experiences</p>
                <a href={getLoginUrl()}>
                  <Button>Sign In</Button>
                </a>
              </CardContent>
            </Card>
          )}

          {/* Posts List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Recent Posts</h2>
            {posts && posts.length > 0 ? (
              posts.map((post) => (
                <Card key={post.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{post.userName || "Anonymous"}</CardTitle>
                        <CardDescription>
                          {new Date(post.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
                    {post.imageUrl && (
                      <img
                        src={post.imageUrl}
                        alt="Post image"
                        className="rounded-lg max-w-full h-auto border border-border"
                      />
                    )}
                    <CommentsSection postId={post.id} isExpanded={expandedComments.has(post.id)} onToggle={() => {
                      const newExpanded = new Set(expandedComments);
                      if (newExpanded.has(post.id)) {
                        newExpanded.delete(post.id);
                      } else {
                        newExpanded.add(post.id);
                      }
                      setExpandedComments(newExpanded);
                    }} />
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No posts yet. Be the first to share!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 border-t bg-card/50">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2024 {APP_TITLE}. Making paradise travel planning effortless with AI.</p>
        </div>
      </footer>
    </div>
  );
}
