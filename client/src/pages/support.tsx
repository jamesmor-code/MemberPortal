import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import ChatInterface from "@/components/ChatInterface";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HelpCircle, Phone, Mail } from "lucide-react";

export default function Support() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'faq':
        toast({
          title: "FAQ",
          description: "FAQ section coming soon!",
        });
        break;
      case 'call':
        toast({
          title: "Schedule Call",
          description: "Call scheduling coming soon!",
        });
        break;
      case 'email':
        toast({
          title: "Email Support",
          description: "Email support coming soon!",
        });
        break;
      default:
        break;
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Navigation>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Support Chat</h1>
          <p className="text-muted-foreground">Get help from our support team in real-time.</p>
        </div>

        {/* Chat Interface */}
        <Card className="border-border shadow-sm mb-8">
          <ChatInterface userId={user.id} />
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            variant="outline"
            className="p-6 h-auto flex flex-col items-start space-y-3 text-left"
            onClick={() => handleQuickAction('faq')}
            data-testid="button-faq"
          >
            <HelpCircle className="text-primary h-6 w-6" />
            <div className="space-y-1">
              <h4 className="font-medium text-foreground text-sm">Frequently Asked Questions</h4>
              <p className="text-xs text-muted-foreground">Browse common questions and answers</p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="p-6 h-auto flex flex-col items-start space-y-3 text-left"
            onClick={() => handleQuickAction('call')}
            data-testid="button-schedule-call"
          >
            <Phone className="text-primary h-6 w-6" />
            <div className="space-y-1">
              <h4 className="font-medium text-foreground text-sm">Schedule a Call</h4>
              <p className="text-xs text-muted-foreground">Book a phone consultation</p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="p-6 h-auto flex flex-col items-start space-y-3 text-left"
            onClick={() => handleQuickAction('email')}
            data-testid="button-email-support"
          >
            <Mail className="text-primary h-6 w-6" />
            <div className="space-y-1">
              <h4 className="font-medium text-foreground text-sm">Email Support</h4>
              <p className="text-xs text-muted-foreground">Send us a detailed message</p>
            </div>
          </Button>
        </div>
      </div>
    </Navigation>
  );
}
