import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Account from "@/pages/account";
import Documents from "@/pages/documents";
import Cards from "@/pages/cards";
import Referrals from "@/pages/referrals";
import Support from "@/pages/support";
import Payments from "@/pages/payments";
import Family from "@/pages/family";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/profile" component={Profile} />
          <Route path="/account" component={Account} />
          <Route path="/documents" component={Documents} />
          <Route path="/cards" component={Cards} />
          <Route path="/referrals" component={Referrals} />
          <Route path="/support" component={Support} />
          <Route path="/payments" component={Payments} />
          <Route path="/family" component={Family} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
