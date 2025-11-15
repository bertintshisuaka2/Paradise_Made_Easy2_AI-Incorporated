import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import MyTrips from "./pages/MyTrips";
import TripDetail from "./pages/TripDetail";
import Dashboard from "./pages/Dashboard";
import Gallery from "./pages/Gallery";
import CreateTrip from "./pages/CreateTrip";
import Documentation from "./pages/Documentation";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/my-trips" component={MyTrips} />
      <Route path="/trip/:id" component={TripDetail} />
      <Route path="/trip/:id/dashboard" component={Dashboard} />
      <Route path="/trip/:id/gallery" component={Gallery} />
      <Route path="/create-trip" component={CreateTrip} />
      <Route path="/docs" component={Documentation} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
