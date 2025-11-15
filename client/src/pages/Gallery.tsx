import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Calendar, Image as ImageIcon, Palmtree, User, X } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "wouter";

export default function Gallery() {
  const { id } = useParams<{ id: string }>();
  const tripId = parseInt(id || "0");
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [selectedPhoto, setSelectedPhoto] = useState<any | null>(null);
  const [filterBy, setFilterBy] = useState<"all" | "date">("all");

  const { data: trip } = trpc.trips.getById.useQuery({ id: tripId });
  const { data: photos, isLoading } = trpc.gallery.getPhotos.useQuery({ tripId });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
        <div className="text-center">
          <Palmtree className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading gallery...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <ImageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
            <p className="text-muted-foreground mb-6">Please sign in to view the photo gallery</p>
            <Button asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const sortedPhotos = photos ? [...photos].sort((a, b) => {
    if (filterBy === "date") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return 0;
  }) : [];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-xl hover:text-primary transition-colors">
            <Palmtree className="h-6 w-6 text-primary" />
            <span>{APP_TITLE}</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
              Home
            </Link>
            <Link href={`/trip/${tripId}`} className="text-sm font-medium hover:text-primary transition-colors">
              Back to Trip
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">{trip?.destination || "Trip"} Photo Gallery</h1>
            <p className="text-muted-foreground">
              {photos?.length || 0} {photos?.length === 1 ? "photo" : "photos"} shared by travelers
            </p>
          </div>

          {/* Filter Options */}
          <div className="mb-6 flex gap-2">
            <Button
              variant={filterBy === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterBy("all")}
            >
              All Photos
            </Button>
            <Button
              variant={filterBy === "date" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterBy("date")}
            >
              <Calendar className="h-4 w-4 mr-2" />
              By Date
            </Button>
          </div>

          {/* Photo Grid */}
          {sortedPhotos && sortedPhotos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sortedPhotos.map((photo) => (
                <Card
                  key={photo.id}
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow group"
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      src={photo.imageUrl!}
                      alt={photo.content || "Trip photo"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4" />
                          <span>{photo.userName || "Anonymous"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No Photos Yet</h3>
                <p className="mb-4">Be the first to share photos from this trip!</p>
                <Button asChild>
                  <Link href={`/trip/${tripId}/dashboard`}>Go to Dashboard</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Lightbox Dialog */}
      {selectedPhoto && (
        <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-4xl p-0">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white"
                onClick={() => setSelectedPhoto(null)}
              >
                <X className="h-4 w-4" />
              </Button>
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.content || "Trip photo"}
                className="w-full h-auto max-h-[80vh] object-contain"
              />
              <div className="p-6 bg-background">
                <div className="flex items-center gap-3 mb-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <span className="font-semibold">{selectedPhoto.userName || "Anonymous"}</span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(selectedPhoto.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {selectedPhoto.content && (
                  <p className="text-foreground">{selectedPhoto.content}</p>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 border-t bg-card/50">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2024 {APP_TITLE}. Making paradise travel planning effortless with AI.</p>
        </div>
      </footer>
    </div>
  );
}
