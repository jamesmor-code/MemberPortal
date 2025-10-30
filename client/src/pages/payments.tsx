import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, Download, FileText, Calendar, DollarSign, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function PaymentsPage() {
  const [showAddCard, setShowAddCard] = useState(false);
  const { toast } = useToast();

  const { data: paymentHistory, isLoading: loadingHistory } = useQuery({
    queryKey: ['/api/stripe/payment-history'],
  });

  const { data: invoicesData, isLoading: loadingInvoices } = useQuery({
    queryKey: ['/api/stripe/invoices'],
  });

  const { data: paymentMethodsData, isLoading: loadingMethods } = useQuery({
    queryKey: ['/api/stripe/payment-methods'],
  });

  const payments = (paymentHistory as any)?.payments || [];
  const invoices = (invoicesData as any)?.invoices || [];
  const paymentMethods = (paymentMethodsData as any)?.paymentMethods || [];

  const handleRemoveCard = async (paymentMethodId: string) => {
    try {
      await fetch(`/api/stripe/payment-methods/${paymentMethodId}`, {
        method: 'DELETE',
      });
      await queryClient.invalidateQueries({ queryKey: ['/api/stripe/payment-methods'] });
      toast({
        title: "Card removed",
        description: "Your payment method has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove payment method. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'succeeded':
      case 'paid':
        return <Badge className="bg-green-500 dark:bg-green-600" data-testid="badge-status-success">Paid</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 dark:bg-yellow-600" data-testid="badge-status-pending">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-500 dark:bg-red-600" data-testid="badge-status-failed">Failed</Badge>;
      default:
        return <Badge variant="outline" data-testid="badge-status-default">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="heading-payments">Payments & Billing</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1" data-testid="text-description">
            Manage your payment methods, view invoices, and track payment history
          </p>
        </div>
      </div>

      <Tabs defaultValue="payment-methods" className="space-y-4">
        <TabsList className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <TabsTrigger value="payment-methods" data-testid="tab-payment-methods">
            <CreditCard className="w-4 h-4 mr-2" />
            Payment Methods
          </TabsTrigger>
          <TabsTrigger value="payment-history" data-testid="tab-payment-history">
            <DollarSign className="w-4 h-4 mr-2" />
            Payment History
          </TabsTrigger>
          <TabsTrigger value="invoices" data-testid="tab-invoices">
            <FileText className="w-4 h-4 mr-2" />
            Invoices
          </TabsTrigger>
        </TabsList>

        <TabsContent value="payment-methods" className="space-y-4">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-gray-900 dark:text-white" data-testid="heading-payment-methods">Saved Payment Methods</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Manage your credit and debit cards
                  </CardDescription>
                </div>
                <Button 
                  onClick={() => setShowAddCard(true)}
                  className="bg-[#FF6B35] hover:bg-[#E55A25] text-white"
                  data-testid="button-add-card"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Card
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingMethods ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-loading">
                  Loading payment methods...
                </div>
              ) : paymentMethods.length === 0 ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-no-cards">
                  No payment methods on file. Add a card to get started.
                </div>
              ) : (
                <div className="space-y-4">
                  {paymentMethods.map((method: any) => (
                    <div
                      key={method.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                      data-testid={`card-payment-method-${method.id}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                          <CreditCard className="w-6 h-6 text-[#FF6B35]" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-card-brand-${method.id}`}>
                            {method.card.brand.toUpperCase()} •••• {method.card.last4}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-card-expiry-${method.id}`}>
                            Expires {method.card.exp_month}/{method.card.exp_year}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveCard(method.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                        data-testid={`button-remove-card-${method.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment-history" className="space-y-4">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white" data-testid="heading-payment-history">Payment History</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                View all your past payments and transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingHistory ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-loading">
                  Loading payment history...
                </div>
              ) : payments.length === 0 ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-no-payments">
                  No payment history available.
                </div>
              ) : (
                <div className="space-y-4">
                  {payments.map((payment: any) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                      data-testid={`card-payment-${payment.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-payment-description-${payment.id}`}>
                            {payment.description || "Payment"}
                          </div>
                          {getStatusBadge(payment.status)}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center" data-testid={`text-payment-date-${payment.id}`}>
                            <Calendar className="w-4 h-4 mr-1" />
                            {format(new Date(payment.created * 1000), 'MMM dd, yyyy')}
                          </div>
                          {payment.payment_method_details?.card && (
                            <div data-testid={`text-payment-card-${payment.id}`}>
                              {payment.payment_method_details.card.brand.toUpperCase()} •••• {payment.payment_method_details.card.last4}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-gray-900 dark:text-white" data-testid={`text-payment-amount-${payment.id}`}>
                          ${(payment.amount / 100).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white" data-testid="heading-invoices">Invoices</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Download and view your billing invoices
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingInvoices ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-loading">
                  Loading invoices...
                </div>
              ) : invoices.length === 0 ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400" data-testid="text-no-invoices">
                  No invoices available.
                </div>
              ) : (
                <div className="space-y-4">
                  {invoices.map((invoice: any) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                      data-testid={`card-invoice-${invoice.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-invoice-number-${invoice.id}`}>
                            Invoice #{invoice.number || invoice.id.slice(-8)}
                          </div>
                          {getStatusBadge(invoice.status)}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center" data-testid={`text-invoice-date-${invoice.id}`}>
                            <Calendar className="w-4 h-4 mr-1" />
                            {format(new Date(invoice.created * 1000), 'MMM dd, yyyy')}
                          </div>
                          {invoice.due_date && (
                            <div data-testid={`text-invoice-due-${invoice.id}`}>
                              Due: {format(new Date(invoice.due_date * 1000), 'MMM dd, yyyy')}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="text-xl font-bold text-gray-900 dark:text-white" data-testid={`text-invoice-amount-${invoice.id}`}>
                            ${(invoice.amount_due / 100).toFixed(2)}
                          </div>
                        </div>
                        {invoice.invoice_pdf && (
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            data-testid={`button-download-invoice-${invoice.id}`}
                          >
                            <a href={invoice.invoice_pdf} target="_blank" rel="noopener noreferrer">
                              <Download className="w-4 h-4 mr-2" />
                              Download
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showAddCard} onOpenChange={setShowAddCard}>
        <DialogContent className="bg-white dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Add Payment Method</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Add a new credit or debit card to your account
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 text-center text-gray-600 dark:text-gray-400">
            Stripe card input integration coming soon...
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
