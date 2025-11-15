import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Calendar, Clock, MapPin, Palmtree, Users, Check, X, HelpCircle } from "lucide-react";
import { Link, useParams } from "wouter";

export default function TripDetail() {
  const { id } = useParams<{ id: string }>();
  const tripId = parseInt(id || "0");
  const { isAuthenticated, loading: authLoading } = useAuth();

  const { data: trip, isLoading } = trpc.trips.getById.useQuery({ id: tripId });
  const { data: guests, refetch: refetchGuests } = trpc.guests.list.useQuery({ tripId });
  const { data: posts } = trpc.posts.list.useQuery({ tripId });
  const updateStatus = trpc.guests.updateStatus.useMutation({
    onSuccess: () => {
      refetchGuests();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading trip details...</p>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Trip Not Found</CardTitle>
            <CardDescription>The trip you're looking for doesn't exist.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Group itinerary by date
  const itineraryByDate = trip.itinerary?.reduce((acc, item) => {
    const dateKey = new Date(item.date).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(item);
    return acc;
  }, {} as Record<string, typeof trip.itinerary>);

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

      {/* Hero Image */}
      {trip.imageUrl && (
        <div className="relative h-96 overflow-hidden">
          <img
            src={trip.imageUrl}
            alt={trip.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="container mx-auto">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
                {trip.title}
              </h2>
              <div className="flex items-center gap-4 text-muted-foreground">
                <span className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {trip.destination}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {new Date(trip.startDate).toLocaleDateString()} -{" "}
                  {new Date(trip.endDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="container mx-auto px-4 py-8 flex-1">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-4 mx-auto mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
            <TabsTrigger value="guests">Guests</TabsTrigger>
            <TabsTrigger value="gallery" asChild>
              <Link href={`/trip/${tripId}/gallery`}>
                <a>Gallery</a>
              </Link>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="max-w-4xl mx-auto space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Trip Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Description</h3>
                    <p className="text-muted-foreground">
                      {trip.description || "No description available."}
                    </p>
                  </div>
                  <Separator />
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">Price per Person</h3>
                      <p className="text-2xl font-bold text-primary">${trip.price}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">Duration</h3>
                      <p className="text-muted-foreground">
                        {Math.ceil(
                          (new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                        )}{" "}
                        days
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Link href={`/trip/${tripId}/dashboard`}>
                <Button size="lg" className="w-full">
                  View Trip Dashboard & Posts
                </Button>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="itinerary">
            <div className="max-w-4xl mx-auto space-y-6">
              {itineraryByDate &&
                Object.entries(itineraryByDate).map(([date, items]) => (
                  <Card key={date}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        {date}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {items.map((item) => (
                          <div key={item.id} className="flex gap-4">
                            <div className="flex items-center gap-2 text-muted-foreground min-w-24">
                              <Clock className="h-4 w-4" />
                              <span className="text-sm">{item.time || "All day"}</span>
                            </div>
                            <div className="flex-1">
                              <p className="text-foreground">{item.activity}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              {(!itineraryByDate || Object.keys(itineraryByDate).length === 0) && (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No itinerary items yet.
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="guests">
            <div className="max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Guest List ({guests?.length || 0})
                  </CardTitle>
                  <CardDescription>People attending this trip</CardDescription>
                </CardHeader>
                <CardContent>
                  {guests && guests.length > 0 ? (
                    <div className="space-y-3">
                      {guests.map((guest) => (
                        <div
                          key={guest.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                        >
                          <div>
                            <p className="font-medium text-foreground">
                              {guest.userName || "Unknown User"}
                            </p>
                            <p className="text-sm text-muted-foreground">{guest.userEmail}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {isAuthenticated && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant={guest.status === "confirmed" ? "default" : "outline"}
                                  onClick={() => updateStatus.mutate({ guestId: guest.id, status: "confirmed" })}
                                  disabled={updateStatus.isPending}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={guest.status === "invited" ? "default" : "outline"}
                                  onClick={() => updateStatus.mutate({ guestId: guest.id, status: "invited" })}
                                  disabled={updateStatus.isPending}
                                >
                                  <HelpCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={guest.status === "declined" ? "destructive" : "outline"}
                                  onClick={() => updateStatus.mutate({ guestId: guest.id, status: "declined" })}
                                  disabled={updateStatus.isPending}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                            <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                              guest.status === "confirmed" ? "bg-green-100 text-green-700" :
                              guest.status === "declined" ? "bg-red-100 text-red-700" :
                              "bg-yellow-100 text-yellow-700"
                            }`}>
                              {guest.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No guests yet.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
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
