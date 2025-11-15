import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Calendar, MapPin, Palmtree, Users, Search, SlidersHorizontal, Menu, X, BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const { data: trips, isLoading: tripsLoading } = trpc.trips.list.useQuery();
  const [scrollY, setScrollY] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filter trips based on search and price
  const filteredTrips = trips?.filter(trip => {
    const matchesSearch = searchQuery === "" || 
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesMinPrice = minPrice === "" || trip.price >= Number(minPrice);
    const matchesMaxPrice = maxPrice === "" || trip.price <= Number(maxPrice);
    
    return matchesSearch && matchesMinPrice && matchesMaxPrice;
  }) || [];

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palmtree className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">{APP_TITLE}</h1>
          </div>
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/docs">
              <Button variant="outline" className="gap-2">
                <BookOpen className="h-4 w-4" />
                Documentation
              </Button>
            </Link>
            {isAuthenticated && (
              <Link href="/create-trip">
                <Button variant="outline">Create Trip</Button>
              </Link>
            )}
            {!loading && (
              <>
                {isAuthenticated ? (
                  <>
                    <Link href="/">
                      <Button variant="ghost">Home</Button>
                    </Link>
                    <Link href="/my-trips">
                      <Button variant="ghost">My Trips</Button>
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
          
          {/* Mobile Navigation */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-4 mt-8">
                <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    <Palmtree className="h-4 w-4 mr-2" />
                    Home
                  </Button>
                </Link>
                <Link href="/docs" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-start">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Documentation
                  </Button>
                </Link>
                {isAuthenticated && (
                  <>
                    <Link href="/my-trips" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start">
                        <MapPin className="h-4 w-4 mr-2" />
                        My Trips
                      </Button>
                    </Link>
                    <Link href="/create-trip" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-start">
                        Create Trip
                      </Button>
                    </Link>
                  </>
                )}
                {!loading && !isAuthenticated && (
                  <a href={getLoginUrl()}>
                    <Button className="w-full">Sign In</Button>
                  </a>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Full-Screen Hero Section with Background Image */}
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
        {/* Background Image with Parallax */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-100 ease-out"
          style={{
            backgroundImage: 'url(https://files.manuscdn.com/user_upload_by_module/session_file/310519663186201131/zJNUAmGcxBStKxEF.png)',
            transform: `translateY(${scrollY * 0.5}px)`,
            willChange: 'transform'
          }}
        />
        {/* Dark Overlay for Text Readability */}
        <div className="absolute inset-0 bg-black/40" />
        
        {/* Hero Content */}
        <div className="relative z-10 container mx-auto text-center max-w-4xl">
          <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-2xl">
            Paradise Made Easy - <span className="text-cyan-400">Version 2.AI</span>
          </h2>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto drop-shadow-lg">
            Plan unforgettable trips with friends and family. Share itineraries, manage guests, and create lasting memories together.
          </p>
          {!isAuthenticated && !loading && (
            <a href={getLoginUrl()}>
              <Button size="lg" className="text-lg px-8 py-6 bg-cyan-500 hover:bg-cyan-600 text-white shadow-2xl">
                Get Started Free
              </Button>
            </a>
          )}
        </div>
        
        {/* Scroll Down Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-white/50 rounded-full" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-card/30">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center text-foreground mb-12">
            Everything You Need for Paradise Travel
          </h3>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Shared Itineraries Card */}
            {trips && trips.length > 0 ? (
              <Link href={`/trip/${trips[0].id}`}>
                <Card className="border-2 hover:border-primary hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader>
                    <Calendar className="h-12 w-12 text-primary mb-4" />
                    <CardTitle>Shared Itineraries</CardTitle>
                    <CardDescription>
                      Keep everyone on the same page with detailed day-by-day schedules
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ) : (
              <Card className="border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <Calendar className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>Shared Itineraries</CardTitle>
                  <CardDescription>
                    Keep everyone on the same page with detailed day-by-day schedules
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
            
            {/* Guest Management Card */}
            {trips && trips.length > 0 ? (
              <Link href={`/trip/${trips[0].id}`}>
                <Card className="border-2 hover:border-secondary hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader>
                    <Users className="h-12 w-12 text-secondary mb-4" />
                    <CardTitle>Guest Management</CardTitle>
                    <CardDescription>
                      Easily track who's coming and manage RSVPs in one place
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ) : (
              <Card className="border-2 hover:border-secondary transition-colors">
                <CardHeader>
                  <Users className="h-12 w-12 text-secondary mb-4" />
                  <CardTitle>Guest Management</CardTitle>
                  <CardDescription>
                    Easily track who's coming and manage RSVPs in one place
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
            
            {/* Trip Dashboard Card */}
            {trips && trips.length > 0 ? (
              <Link href={`/trip/${trips[0].id}/dashboard`}>
                <Card className="border-2 hover:border-accent hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader>
                    <MapPin className="h-12 w-12 text-accent mb-4" />
                    <CardTitle>Trip Dashboard</CardTitle>
                    <CardDescription>
                      Share experiences, photos, and tips with your travel group
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ) : (
              <Card className="border-2 hover:border-accent transition-colors">
                <CardHeader>
                  <MapPin className="h-12 w-12 text-accent mb-4" />
                  <CardTitle>Trip Dashboard</CardTitle>
                  <CardDescription>
                    Share experiences, photos, and tips with your travel group
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Trips Preview Section */}
      {trips && trips.length > 0 && (
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <h3 className="text-3xl font-bold text-center text-foreground mb-8">
              Featured Trips
            </h3>
            
            {/* Search and Filters */}
            <div className="max-w-2xl mx-auto mb-8 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by destination or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-12"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </Button>
              </div>
              
              {showFilters && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Price Range</label>
                        <div className="flex gap-2 items-center">
                          <Input
                            type="number"
                            placeholder="Min"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className="w-24"
                          />
                          <span className="text-muted-foreground">to</span>
                          <Input
                            type="number"
                            placeholder="Max"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="w-24"
                          />
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchQuery("");
                          setMinPrice("");
                          setMaxPrice("");
                        }}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {filteredTrips.length > 0 ? filteredTrips.slice(0, 6).map((trip) => (
                <Link key={trip.id} href={`/trip/${trip.id}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                    {trip.imageUrl && (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={trip.imageUrl}
                          alt={trip.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="text-foreground">{trip.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {trip.destination}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(trip.startDate).toLocaleDateString()}
                        </span>
                        <span className="font-semibold text-primary">${trip.price}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-muted-foreground">No trips match your search criteria</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 border-t bg-card/50">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2024 {APP_TITLE}. Making paradise travel planning effortless with AI.</p>
          <div className="mt-2">
            <Link href="/docs" className="text-sm hover:text-foreground transition-colors">
              📚 View Documentation
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
