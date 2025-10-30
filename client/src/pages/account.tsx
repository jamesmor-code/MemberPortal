import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import { getMembershipLimits } from "@shared/membershipLimits";

export default function Account() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    membershipBilling: '',
    shareRequestAmount: '',
    maxContribution: '',
    contributionRequest: '',
    invoice: '',
  });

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

  // Populate form with user data
  useEffect(() => {
    if (user) {
      setFormData({
        membershipBilling: user.membershipBilling || '',
        shareRequestAmount: user.shareRequestAmount || '',
        maxContribution: user.maxContribution || '',
        contributionRequest: user.contributionRequest || '',
        invoice: user.invoice || '',
      });
    }
  }, [user]);

  const updateAccountMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest('PUT', '/api/profile', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Account settings updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditing(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update account settings",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAccountMutation.mutate(formData);
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        membershipBilling: user.membershipBilling || '',
        shareRequestAmount: user.shareRequestAmount || '',
        maxContribution: user.maxContribution || '',
        contributionRequest: user.contributionRequest || '',
        invoice: user.invoice || '',
      });
    }
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Get membership limits to calculate fixed values
  const membershipLimits = getMembershipLimits(user.membershipLevel || 'Single');
  const fixedMaxContribution = membershipLimits.maxMonthlyContribution.toFixed(2);
  const fixedMemberResponsibility = membershipLimits.memberResponsibility.toFixed(2);

  return (
    <Navigation>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Account Settings</h1>
          <p className="text-muted-foreground">Manage your billing and account details.</p>
        </div>

        <Card className="border-border shadow-sm">
          <CardContent className="p-8">
            {!isEditing ? (
              // Display Mode
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Membership Billing
                    </Label>
                    <p className="mt-2 text-base text-foreground" data-testid="text-membership-billing">
                      {formData.membershipBilling || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Share Request Amount
                    </Label>
                    <p className="mt-2 text-base text-foreground" data-testid="text-share-request-amount">
                      {formData.shareRequestAmount ? `$${formData.shareRequestAmount}` : 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Max Monthly Contribution
                    </Label>
                    <p className="mt-2 text-base text-foreground font-semibold" data-testid="text-max-contribution">
                      ${fixedMaxContribution}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Fixed rate based on {user.membershipLevel || 'Single'} membership
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Member Responsibility
                    </Label>
                    <p className="mt-2 text-base text-foreground font-semibold" data-testid="text-member-responsibility">
                      ${fixedMemberResponsibility}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      First amount of medical expenses
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Contribution Request
                    </Label>
                    <p className="mt-2 text-base text-foreground" data-testid="text-contribution-request">
                      {formData.contributionRequest ? `$${formData.contributionRequest}` : 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Invoice
                    </Label>
                    <p className="mt-2 text-base text-foreground" data-testid="text-invoice">
                      {formData.invoice || 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-primary hover:bg-primary/90"
                    data-testid="button-edit"
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit Account Settings
                  </Button>
                </div>
              </div>
            ) : (
              // Edit Mode
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="membershipBilling" className="text-sm font-medium text-foreground">
                      Membership Billing
                    </Label>
                    <Input
                      id="membershipBilling"
                      type="text"
                      value={formData.membershipBilling}
                      onChange={(e) => handleInputChange('membershipBilling', e.target.value)}
                      className="mt-2"
                      placeholder="Monthly / Quarterly / Annual"
                      data-testid="input-membership-billing"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shareRequestAmount" className="text-sm font-medium text-foreground">
                      Share Request Amount
                    </Label>
                    <Input
                      id="shareRequestAmount"
                      type="number"
                      step="0.01"
                      value={formData.shareRequestAmount}
                      onChange={(e) => handleInputChange('shareRequestAmount', e.target.value)}
                      className="mt-2"
                      placeholder="0.00"
                      data-testid="input-share-request-amount"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Max Monthly Contribution
                    </Label>
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <p className="text-base text-foreground font-semibold" data-testid="text-max-contribution-edit">
                        ${fixedMaxContribution}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Fixed rate based on {user.membershipLevel || 'Single'} membership
                      </p>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Member Responsibility
                    </Label>
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <p className="text-base text-foreground font-semibold" data-testid="text-member-responsibility-edit">
                        ${fixedMemberResponsibility}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        First amount of medical expenses
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="contributionRequest" className="text-sm font-medium text-foreground">
                      Contribution Request
                    </Label>
                    <Input
                      id="contributionRequest"
                      type="number"
                      step="0.01"
                      value={formData.contributionRequest}
                      onChange={(e) => handleInputChange('contributionRequest', e.target.value)}
                      className="mt-2"
                      placeholder="0.00"
                      data-testid="input-contribution-request"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="invoice" className="text-sm font-medium text-foreground">
                      Invoice
                    </Label>
                    <Input
                      id="invoice"
                      type="text"
                      value={formData.invoice}
                      onChange={(e) => handleInputChange('invoice', e.target.value)}
                      className="mt-2"
                      placeholder="Invoice number or reference"
                      data-testid="input-invoice"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateAccountMutation.isPending}
                    className="bg-primary hover:bg-primary/90"
                    data-testid="button-save-changes"
                  >
                    {updateAccountMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </Navigation>
  );
}
