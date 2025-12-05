import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  User, 
  Mail, 
  Phone, 
  Calendar,
  ArrowLeft,
  UserCheck
} from 'lucide-react';

type VerificationStatus = 'loading' | 'valid' | 'used' | 'invalid';

interface Participant {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  ticket_code: string;
  created_at: string;
  is_checked: boolean;
}

const Verify = () => {
  const [searchParams] = useSearchParams();
  const ticketCode = searchParams.get('ticket');
  const [status, setStatus] = useState<VerificationStatus>('loading');
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const verifyTicket = async () => {
      if (!ticketCode) {
        setStatus('invalid');
        return;
      }

      try {
        const { data, error } = await supabase
          .from('participants')
          .select('*')
          .eq('ticket_code', ticketCode)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          setStatus('invalid');
          return;
        }

        setParticipant(data);
        setStatus(data.is_checked ? 'used' : 'valid');
      } catch (error) {
        console.error('Verification error:', error);
        setStatus('invalid');
      }
    };

    verifyTicket();
  }, [ticketCode]);

  const handleCheckIn = async () => {
    if (!participant) return;

    setIsCheckingIn(true);
    try {
      const { error } = await supabase
        .from('participants')
        .update({ is_checked: true })
        .eq('id', participant.id);

      if (error) throw error;

      setParticipant({ ...participant, is_checked: true });
      setStatus('used');
      toast({
        title: 'Check-in Successful',
        description: `${participant.full_name} has been checked in.`,
      });
    } catch (error: any) {
      toast({
        title: 'Check-in Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsCheckingIn(false);
    }
  };

  const renderStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="w-16 h-16 text-muted-foreground animate-spin" />;
      case 'valid':
        return <CheckCircle className="w-16 h-16 text-primary" />;
      case 'used':
        return <AlertTriangle className="w-16 h-16 text-yellow-500" />;
      case 'invalid':
        return <XCircle className="w-16 h-16 text-destructive" />;
    }
  };

  const renderStatusBadge = () => {
    switch (status) {
      case 'valid':
        return <Badge className="bg-primary text-primary-foreground">VALID TICKET</Badge>;
      case 'used':
        return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">ALREADY USED</Badge>;
      case 'invalid':
        return <Badge variant="destructive">INVALID TICKET</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="container max-w-lg mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <Card className="border-primary/20 shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              {renderStatusIcon()}
            </div>
            <CardTitle className="text-2xl">Ticket Verification</CardTitle>
            {ticketCode && (
              <p className="font-mono text-sm text-muted-foreground mt-2">{ticketCode}</p>
            )}
          </CardHeader>
          <CardContent>
            {status === 'loading' && (
              <p className="text-center text-muted-foreground">Verifying ticket...</p>
            )}

            {status === 'invalid' && (
              <div className="text-center">
                <p className="text-muted-foreground mb-4">
                  This ticket code is invalid or does not exist in our system.
                </p>
                <Link to="/admin/scan">
                  <Button variant="outline">Try Scanning Again</Button>
                </Link>
              </div>
            )}

            {(status === 'valid' || status === 'used') && participant && (
              <div className="space-y-4">
                <div className="flex justify-center mb-4">
                  {renderStatusBadge()}
                </div>

                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Full Name</p>
                      <p className="font-medium text-foreground">{participant.full_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="font-medium text-foreground">{participant.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="font-medium text-foreground">{participant.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Registered</p>
                      <p className="font-medium text-foreground">
                        {new Date(participant.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {status === 'valid' && (
                  <Button 
                    className="w-full" 
                    onClick={handleCheckIn}
                    disabled={isCheckingIn}
                  >
                    {isCheckingIn ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Checking In...
                      </>
                    ) : (
                      <>
                        <UserCheck className="mr-2 h-4 w-4" />
                        Mark as Checked-In
                      </>
                    )}
                  </Button>
                )}

                {status === 'used' && (
                  <div className="text-center text-sm text-muted-foreground">
                    This ticket has already been used for entry.
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Verify;
