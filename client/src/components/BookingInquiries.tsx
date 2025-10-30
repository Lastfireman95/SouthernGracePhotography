import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Contact } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Mail, Phone, MessageSquare, User, Trash2 } from "lucide-react";

export default function BookingInquiries() {
  const { toast } = useToast();
  
  const { data: inquiries, isLoading } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
  });

  const deleteInquiryMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/contacts/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
      toast({
        title: "Success",
        description: "Booking inquiry deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete booking inquiry.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading inquiries...</p>
        </div>
      </div>
    );
  }

  if (!inquiries || inquiries.length === 0) {
    return (
      <div className="py-16 md:py-24 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-foreground mb-2">No Booking Inquiries Yet</h2>
          <p className="text-muted-foreground">
            When customers submit booking requests, they'll appear here.
          </p>
        </div>
      </div>
    );
  }

  const sortedInquiries = [...inquiries].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="py-8 px-6 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mb-2">
            Booking Inquiries
          </h2>
          <p className="text-lg text-muted-foreground">
            View and manage customer booking requests
          </p>
        </div>

        <div className="space-y-4">
          {sortedInquiries.map((inquiry) => (
            <Card key={inquiry.id} data-testid={`inquiry-${inquiry.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">
                      <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-muted-foreground" />
                        {inquiry.name}
                      </div>
                    </CardTitle>
                    <Badge variant="secondary" data-testid={`badge-package-${inquiry.id}`}>
                      {inquiry.selectedPackage}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sm text-muted-foreground" data-testid={`text-date-${inquiry.id}`}>
                      {new Date(inquiry.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteInquiryMutation.mutate(inquiry.id)}
                      disabled={deleteInquiryMutation.isPending}
                      data-testid={`button-delete-inquiry-${inquiry.id}`}
                      title="Delete inquiry"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`mailto:${inquiry.email}`}
                      className="text-foreground hover:text-primary transition-colors hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                      data-testid={`link-email-${inquiry.id}`}
                    >
                      {inquiry.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`tel:${inquiry.phone}`}
                      className="text-foreground hover:text-primary transition-colors hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                      data-testid={`link-phone-${inquiry.id}`}
                    >
                      {inquiry.phone}
                    </a>
                  </div>
                  {inquiry.preferredDate && (
                    <div className="flex items-center gap-2 text-sm md:col-span-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground" data-testid={`text-preferred-date-${inquiry.id}`}>
                        Preferred Date: {inquiry.preferredDate}
                      </span>
                    </div>
                  )}
                </div>
                <div className="border-t pt-4">
                  <div className="flex items-start gap-2 text-sm">
                    <MessageSquare className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground mb-1">Message:</p>
                      <p className="text-muted-foreground whitespace-pre-wrap" data-testid={`text-message-${inquiry.id}`}>
                        {inquiry.message}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
