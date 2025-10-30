import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, User, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFamilyMemberSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { useAuth } from "@/hooks/useAuth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getMembershipLimits } from "@shared/membershipLimits";

const formSchema = insertFamilyMemberSchema.omit({ userId: true }).extend({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  relationship: z.string().min(1, "Relationship is required"),
});

type FormData = z.infer<typeof formSchema>;

export default function FamilyPage() {
  const [showDialog, setShowDialog] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: familyMembers = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/family-members'],
  });

  // Refetch user data when component mounts to ensure we have latest membership level
  useEffect(() => {
    // Force refetch of user data on mount
    queryClient.refetchQueries({ queryKey: ['/api/auth/user'] });
  }, []);

  const membershipLimits = getMembershipLimits(user?.membershipLevel || 'single');
  const canAddMembers = familyMembers.length < membershipLimits.maxMembers;
  const hasSpouse = familyMembers.some((m: any) => m.relationship === 'spouse');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      relationship: "",
      dateOfBirth: "",
      gender: "",
      email: "",
      phone: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch('/api/family-members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create family member');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/family-members'] });
      setShowDialog(false);
      form.reset();
      toast({
        title: "Success",
        description: "Family member added successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add family member",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormData> }) => {
      const response = await fetch(`/api/family-members/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/family-members'] });
      setShowDialog(false);
      setEditingMember(null);
      form.reset();
      toast({
        title: "Success",
        description: "Family member updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update family member",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await fetch(`/api/family-members/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/family-members'] });
      toast({
        title: "Success",
        description: "Family member removed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove family member",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (member: any) => {
    setEditingMember(member);
    form.reset({
      firstName: member.firstName,
      lastName: member.lastName,
      relationship: member.relationship,
      dateOfBirth: member.dateOfBirth || "",
      gender: member.gender || "",
      email: member.email || "",
      phone: member.phone || "",
    });
    setShowDialog(true);
  };

  const handleSubmit = (data: FormData) => {
    if (editingMember) {
      updateMutation.mutate({ id: editingMember.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleAddNew = () => {
    setEditingMember(null);
    form.reset({
      firstName: "",
      lastName: "",
      relationship: "",
      dateOfBirth: "",
      gender: "",
      email: "",
      phone: "",
    });
    setShowDialog(true);
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="heading-family">Family Members</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1" data-testid="text-description">
            Manage your family members and dependents
          </p>
        </div>
        <Button 
          onClick={handleAddNew}
          disabled={!canAddMembers}
          className="bg-[#FF6B35] hover:bg-[#E55A25] text-white disabled:opacity-50 disabled:cursor-not-allowed"
          data-testid="button-add-member"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      {/* Membership Info Alert */}
      <Alert className="mb-6 border-[#FF6B35] bg-orange-50 dark:bg-orange-900/10">
        <AlertCircle className="h-4 w-4 text-[#FF6B35]" />
        <AlertDescription className="text-gray-700 dark:text-gray-300">
          <div className="font-semibold mb-1">
            {user?.membershipLevel || 'Single'} Membership - {membershipLimits.cost}
          </div>
          <div className="text-sm">
            {membershipLimits.description}
            {membershipLimits.maxMembers > 0 && (
              <span className="ml-2">
                ({familyMembers.length} of {membershipLimits.maxMembers === 999 ? 'unlimited' : membershipLimits.maxMembers} members added)
              </span>
            )}
          </div>
        </AlertDescription>
      </Alert>

      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-gray-900 dark:text-white" data-testid="heading-members-list">Members</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Your registered family members and dependents
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-loading">
              Loading family members...
            </div>
          ) : familyMembers.length === 0 ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-no-members">
              No family members added yet. Click "Add Member" to get started.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {familyMembers.map((member: any) => (
                <div
                  key={member.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  data-testid={`card-member-${member.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                        <User className="w-5 h-5 text-[#FF6B35]" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white" data-testid={`text-member-name-${member.id}`}>
                          {member.firstName} {member.lastName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 capitalize" data-testid={`text-member-relationship-${member.id}`}>
                          {member.relationship}
                        </p>
                        {member.dateOfBirth && (
                          <p className="text-sm text-gray-500 dark:text-gray-500" data-testid={`text-member-dob-${member.id}`}>
                            DOB: {member.dateOfBirth}
                          </p>
                        )}
                        {member.email && (
                          <p className="text-sm text-gray-500 dark:text-gray-500" data-testid={`text-member-email-${member.id}`}>
                            {member.email}
                          </p>
                        )}
                        {member.phone && (
                          <p className="text-sm text-gray-500 dark:text-gray-500" data-testid={`text-member-phone-${member.id}`}>
                            {member.phone}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(member)}
                        data-testid={`button-edit-${member.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate(member.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                        data-testid={`button-delete-${member.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {editingMember ? "Edit Family Member" : "Add Family Member"}
            </DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              {editingMember ? "Update family member information" : "Add a new family member or dependent"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">First Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="John" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="input-first-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 dark:text-white">Last Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Doe" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="input-last-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="relationship"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">Relationship</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="select-relationship">
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                        {membershipLimits.allowedRelationships.includes('spouse') && (
                          // For Couple membership (maxMembers === 1), hide spouse if one exists unless editing
                          // For other memberships, always show spouse option
                          (membershipLimits.maxMembers !== 1 || !hasSpouse || editingMember?.relationship === 'spouse') && (
                            <SelectItem value="spouse">Spouse</SelectItem>
                          )
                        )}
                        {membershipLimits.allowedRelationships.includes('child') && (
                          <SelectItem value="child">Child</SelectItem>
                        )}
                        {membershipLimits.allowedRelationships.includes('dependent') && (
                          <SelectItem value="dependent">Dependent</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">Date of Birth</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} type="date" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="input-dob" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="select-gender">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">Email (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} type="email" placeholder="email@example.com" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="input-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-white">Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} type="tel" placeholder="(555) 123-4567" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" data-testid="input-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowDialog(false);
                    setEditingMember(null);
                    form.reset();
                  }}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[#FF6B35] hover:bg-[#E55A25] text-white"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save"
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
