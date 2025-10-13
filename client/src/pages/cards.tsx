import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import DigitalCard from "@/components/DigitalCard";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Pill } from "lucide-react";
import type { DigitalCard as DigitalCardType } from "@shared/schema";

export default function Cards() {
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

  const { data: digitalCards, isLoading: cardsLoading } = useQuery<DigitalCardType[]>({
    queryKey: ["/api/digital-cards"],
    enabled: !!user,
  });

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const membershipCard = digitalCards?.find(card => card.cardType === 'membership');
  const drugCard = digitalCards?.find(card => card.cardType === 'drug_discount');

  return (
    <Navigation>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Digital Cards</h1>
          <p className="text-muted-foreground">Access your digital membership and discount cards.</p>
        </div>

        {cardsLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="animate-pulse">
              <div className="bg-gray-300 rounded-xl h-64"></div>
            </div>
            <div className="animate-pulse">
              <div className="bg-gray-300 rounded-xl h-64"></div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Membership Card */}
            {membershipCard ? (
              <DigitalCard
                title="Membership Card"
                subtitle="Premium Member"
                gradient="from-primary to-blue-700"
                icon={<Shield className="h-6 w-6 text-blue-200" />}
                logo="https://placehold.co/100x100/3b82f6/white?text=Logo"
                cardData={{
                  memberName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Member',
                  memberId: membershipCard.cardNumber,
                  validUntil: user.membershipExpiry || '12/2024',
                }}
                type="membership"
              />
            ) : (
              <div className="bg-gradient-to-br from-primary to-blue-700 p-8 rounded-xl shadow-lg text-white">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Membership Card</h3>
                    <p className="text-blue-100 text-sm">Setting up...</p>
                  </div>
                  <Shield className="h-6 w-6 text-blue-200" />
                </div>
                <p className="text-blue-100">Your membership card is being prepared...</p>
              </div>
            )}

            {/* Drug Discount Card */}
            {drugCard ? (
              <DigitalCard
                title="Discount Drug Card"
                subtitle="Prescription Savings"
                gradient="from-accent to-green-700"
                icon={<Pill className="h-6 w-6 text-green-200" />}
                cardData={{
                  cardHolder: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Member',
                  cardNumber: drugCard.cardNumber,
                  groupNumber: drugCard.groupNumber || 'RXGRP001',
                  binNumber: drugCard.binNumber || '123456',
                }}
                type="drug_discount"
              />
            ) : (
              <div className="bg-gradient-to-br from-accent to-green-700 p-8 rounded-xl shadow-lg text-white">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Discount Drug Card</h3>
                    <p className="text-green-100 text-sm">Setting up...</p>
                  </div>
                  <Pill className="h-6 w-6 text-green-200" />
                </div>
                <p className="text-green-100">Your drug discount card is being prepared...</p>
              </div>
            )}
          </div>
        )}

        {/* Card Usage Instructions */}
        <Card className="mt-8 border-border shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">How to Use Your Cards</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-foreground mb-2">Membership Card</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Present at member-exclusive events</li>
                  <li>• Show for member discounts</li>
                  <li>• Use for identity verification</li>
                  <li>• Access member-only areas</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-2">Discount Drug Card</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Present at participating pharmacies</li>
                  <li>• Save up to 80% on prescriptions</li>
                  <li>• No insurance required</li>
                  <li>• Works for family members</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Navigation>
  );
}
