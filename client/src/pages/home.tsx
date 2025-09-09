import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import { CheckCircle, Users, DollarSign, FileText, Upload, Share, MessageCircle } from "lucide-react";
import type { User, Document, Referral } from "@shared/schema";

export default function Home() {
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

  const { data: documents } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    enabled: !!user,
  });

  const { data: referrals } = useQuery<Referral[]>({
    queryKey: ["/api/referrals"],
    enabled: !!user,
  });

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalEarnings = referrals?.reduce((sum, ref) => sum + (ref.status === 'paid' ? parseFloat(ref.earningAmount || '0') : 0), 0) || 0;
  const monthlyEarnings = referrals?.filter(ref => {
    if (!ref.createdAt) return false;
    const refDate = new Date(ref.createdAt);
    const now = new Date();
    return ref.status === 'paid' && refDate.getMonth() === now.getMonth() && refDate.getFullYear() === now.getFullYear();
  }).reduce((sum, ref) => sum + parseFloat(ref.earningAmount || '0'), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user.firstName || 'Member'}!
          </h1>
          <p className="text-muted-foreground">Here's an overview of your membership activity.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-border shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Membership Status</p>
                  <p className="text-2xl font-bold text-accent">Active</p>
                </div>
                <div className="p-3 bg-accent/10 rounded-full">
                  <CheckCircle className="text-accent h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Referrals</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-referrals">
                    {referrals?.length || 0}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-full">
                  <Users className="text-primary h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Earnings This Month</p>
                  <p className="text-2xl font-bold text-accent" data-testid="text-monthly-earnings">
                    ${monthlyEarnings.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-accent/10 rounded-full">
                  <DollarSign className="text-accent h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Documents</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-document-count">
                    {documents?.length || 0}
                  </p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-full">
                  <FileText className="text-muted-foreground h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-border shadow-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {referrals?.slice(0, 3).map((referral) => (
                  <div key={referral.id} className="flex items-center space-x-3">
                    <div className="p-2 bg-accent/10 rounded-full">
                      <Users className="text-accent h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {referral.status === 'completed' ? 'New referral signed up' : 'Referral pending'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {referral.createdAt ? new Date(referral.createdAt).toLocaleDateString() : 'Unknown date'} • 
                        {referral.status === 'paid' ? `+$${referral.earningAmount || '0'} earned` : 'Processing'}
                      </p>
                    </div>
                  </div>
                ))}
                {documents?.slice(0, 2).map((doc) => (
                  <div key={doc.id} className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-full">
                      <FileText className="text-primary h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Document uploaded</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Unknown date'} • {doc.originalName}
                      </p>
                    </div>
                  </div>
                ))}
                {(!referrals?.length && !documents?.length) && (
                  <p className="text-muted-foreground text-sm">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button
                  asChild
                  className="w-full justify-between bg-primary hover:bg-primary/90"
                  data-testid="button-upload-document"
                >
                  <Link href="/documents">
                    <span className="flex items-center">
                      <Upload className="mr-3 h-4 w-4" />
                      Upload Document
                    </span>
                    <span>→</span>
                  </Link>
                </Button>
                
                <Button
                  asChild
                  variant="secondary"
                  className="w-full justify-between"
                  data-testid="button-share-referral"
                >
                  <Link href="/referrals">
                    <span className="flex items-center">
                      <Share className="mr-3 h-4 w-4" />
                      Share Referral Code
                    </span>
                    <span>→</span>
                  </Link>
                </Button>
                
                <Button
                  asChild
                  className="w-full justify-between bg-accent hover:bg-accent/90"
                  data-testid="button-contact-support"
                >
                  <Link href="/support">
                    <span className="flex items-center">
                      <MessageCircle className="mr-3 h-4 w-4" />
                      Contact Support
                    </span>
                    <span>→</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
