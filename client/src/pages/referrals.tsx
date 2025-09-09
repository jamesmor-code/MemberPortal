import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, Calendar, Copy, Share } from "lucide-react";
import type { Referral } from "@shared/schema";

export default function Referrals() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);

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

  const { data: referrals, isLoading: referralsLoading } = useQuery<Referral[]>({
    queryKey: ["/api/referrals"],
    enabled: !!user,
  });

  const handleCopyCode = async () => {
    if (user?.referralCode) {
      try {
        await navigator.clipboard.writeText(user.referralCode);
        setCopiedCode(true);
        toast({
          title: "Copied!",
          description: "Referral code copied to clipboard",
        });
        setTimeout(() => setCopiedCode(false), 2000);
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to copy referral code",
          variant: "destructive",
        });
      }
    }
  };

  const handleShareLink = async () => {
    const shareUrl = `${window.location.origin}?ref=${user?.referralCode}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join MemberPortal',
          text: `Join MemberPortal using my referral code: ${user?.referralCode}`,
          url: shareUrl,
        });
      } catch (err) {
        // Fallback to copy URL
        try {
          await navigator.clipboard.writeText(shareUrl);
          toast({
            title: "Link copied!",
            description: "Referral link copied to clipboard",
          });
        } catch (copyErr) {
          toast({
            title: "Error",
            description: "Failed to share referral link",
            variant: "destructive",
          });
        }
      }
    } else {
      // Fallback to copy URL
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied!",
          description: "Referral link copied to clipboard",
        });
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to copy referral link",
          variant: "destructive",
        });
      }
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalEarnings = referrals?.reduce((sum, ref) => 
    sum + (ref.status === 'paid' ? parseFloat(ref.earningAmount || '0') : 0), 0
  ) || 0;

  const monthlyEarnings = referrals?.filter(ref => {
    if (!ref.createdAt) return false;
    const refDate = new Date(ref.createdAt);
    const now = new Date();
    return ref.status === 'paid' && 
           refDate.getMonth() === now.getMonth() && 
           refDate.getFullYear() === now.getFullYear();
  }).reduce((sum, ref) => sum + parseFloat(ref.earningAmount || '0'), 0) || 0;

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'text-accent';
      case 'completed':
        return 'text-accent';
      case 'pending':
        return 'text-yellow-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Paid';
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Referral Program</h1>
          <p className="text-muted-foreground">Share your referral code and earn money for each successful signup.</p>
        </div>

        {/* Referral Code Section */}
        <Card className="border-border shadow-sm mb-8">
          <CardContent className="p-8 text-center">
            <h3 className="text-xl font-semibold text-foreground mb-4">Your Referral Code</h3>
            <div className="bg-muted p-6 rounded-lg mb-6">
              <div className="text-3xl font-mono font-bold text-primary mb-2" data-testid="text-referral-code">
                {user.referralCode || 'GENERATING...'}
              </div>
              <p className="text-muted-foreground">Share this code to earn $20 per signup</p>
            </div>
            <div className="flex justify-center space-x-4">
              <Button
                onClick={handleCopyCode}
                disabled={!user.referralCode}
                className="bg-primary hover:bg-primary/90"
                data-testid="button-copy-code"
              >
                <Copy className="mr-2 h-4 w-4" />
                {copiedCode ? 'Copied!' : 'Copy Code'}
              </Button>
              <Button
                variant="secondary"
                onClick={handleShareLink}
                disabled={!user.referralCode}
                data-testid="button-share-link"
              >
                <Share className="mr-2 h-4 w-4" />
                Share Link
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Earnings Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-border shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="p-4 bg-accent/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <DollarSign className="text-accent h-8 w-8" />
              </div>
              <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-total-earnings">
                ${totalEarnings.toFixed(2)}
              </div>
              <div className="text-muted-foreground text-sm">Total Earnings</div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="p-4 bg-primary/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Users className="text-primary h-8 w-8" />
              </div>
              <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-successful-referrals">
                {referrals?.filter(ref => ref.status === 'completed' || ref.status === 'paid').length || 0}
              </div>
              <div className="text-muted-foreground text-sm">Successful Referrals</div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="p-4 bg-secondary/50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Calendar className="text-muted-foreground h-8 w-8" />
              </div>
              <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-monthly-earnings">
                ${monthlyEarnings.toFixed(2)}
              </div>
              <div className="text-muted-foreground text-sm">This Month</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Referrals */}
        <Card className="border-border shadow-sm">
          <CardContent className="p-0">
            <div className="p-6 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">Recent Referrals</h3>
            </div>
            
            {referralsLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : referrals && referrals.length > 0 ? (
              <div className="divide-y divide-border">
                {referrals.map((referral) => (
                  <div key={referral.id} className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 bg-accent rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {getInitials(referral.referredEmail || 'N/A')}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground" data-testid={`text-referral-email-${referral.id}`}>
                          {referral.referredEmail || 'Email not available'}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Referred on {referral.createdAt ? new Date(referral.createdAt).toLocaleDateString() : 'Unknown date'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${getStatusColor(referral.status)}`}>
                        {referral.status === 'paid' || referral.status === 'completed' 
                          ? `+$${referral.earningAmount}` 
                          : getStatusText(referral.status)
                        }
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {getStatusText(referral.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No referrals yet</h3>
                <p className="text-muted-foreground">Share your referral code to start earning!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
