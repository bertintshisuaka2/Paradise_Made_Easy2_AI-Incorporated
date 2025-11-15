import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Calendar, DollarSign, MapPin, Palmtree, Plus } from "lucide-react";
import { Link } from "wouter";

export default function MyTrips() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { data: trips, isLoading } = trpc.trips.getUserTrips.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
        <div className="text-center">
          <Palmtree className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your trips...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Palmtree className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
            <p className="text-muted-foreground mb-6">Please sign in to view your trips</p>
            <Button asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const now = new Date();
  const upcomingTrips = trips?.filter(trip => new Date(trip.startDate) >= now) || [];
  const pastTrips = trips?.filter(trip => new Date(trip.startDate) < now) || [];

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
            <Link href="/create-trip">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Create Trip
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">My Trips</h1>
            <p className="text-muted-foreground">
              Manage your upcoming adventures and past memories
            </p>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="upcoming">
                Upcoming ({upcomingTrips.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                Past ({pastTrips.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              {upcomingTrips.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingTrips.map((trip) => (
                    <Link key={trip.id} href={`/trip/${trip.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                        <div className="aspect-video relative overflow-hidden">
                          <img
                            src={trip.imageUrl || "https://images.unsplash.com/photo-1559827260-dc66d52bef19"}
                            alt={trip.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                            {trip.title}
                          </h3>
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              <span>{trip.destination}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {new Date(trip.startDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <DollarSign className="h-4 w-4" />
                              <span className="font-semibold text-primary">${trip.price}</span>
                            </div>
                          </div>
                          <div className="mt-4 flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1" asChild>
                              <Link href={`/trip/${trip.id}/dashboard`}>Dashboard</Link>
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1" asChild>
                              <Link href={`/trip/${trip.id}/gallery`}>Gallery</Link>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Palmtree className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">No Upcoming Trips</h3>
                    <p className="mb-4">Start planning your next adventure!</p>
                    <Button asChild>
                      <Link href="/create-trip">Create a Trip</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="past">
              {pastTrips.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pastTrips.map((trip) => (
                    <Link key={trip.id} href={`/trip/${trip.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group opacity-90">
                        <div className="aspect-video relative overflow-hidden">
                          <img
                            src={trip.imageUrl || "https://images.unsplash.com/photo-1559827260-dc66d52bef19"}
                            alt={trip.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 grayscale-[30%]"
                          />
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                            {trip.title}
                          </h3>
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              <span>{trip.destination}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {new Date(trip.startDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                          <div className="mt-4">
                            <Button size="sm" variant="outline" className="w-full" asChild>
                              <Link href={`/trip/${trip.id}/gallery`}>View Gallery</Link>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">No Past Trips</h3>
                    <p>Your completed trips will appear here</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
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
