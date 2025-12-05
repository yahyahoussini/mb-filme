import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, CameraOff, ArrowLeft, QrCode } from 'lucide-react';

const AdminScan = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // Extract ticket code from URL or use directly
          let ticketCode = decodedText;
          try {
            const url = new URL(decodedText);
            const ticket = url.searchParams.get('ticket');
            if (ticket) ticketCode = ticket;
          } catch {
            // Not a URL, use as-is
          }

          scanner.stop().then(() => {
            setIsScanning(false);
            navigate(`/verify?ticket=${ticketCode}`);
          });
        },
        () => {
          // QR scan failure - ignore, continue scanning
        }
      );

      setIsScanning(true);
    } catch (error: any) {
      console.error('Scanner error:', error);
      setHasCamera(false);
      toast({
        title: 'Camera Error',
        description: 'Could not access camera. Please check permissions.',
        variant: 'destructive',
      });
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
      setIsScanning(false);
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
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">QR Scanner</CardTitle>
            <CardDescription>
              Scan attendee tickets for verification
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!hasCamera ? (
              <div className="text-center py-8">
                <CameraOff className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Camera access is required to scan QR codes.
                </p>
                <Button onClick={() => setHasCamera(true)} variant="outline">
                  Try Again
                </Button>
              </div>
            ) : (
              <>
                <div 
                  id="qr-reader" 
                  className={`w-full rounded-lg overflow-hidden bg-muted ${!isScanning ? 'hidden' : ''}`}
                  style={{ minHeight: isScanning ? '300px' : '0' }}
                />

                {!isScanning && (
                  <div className="text-center py-8">
                    <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      Click the button below to start scanning
                    </p>
                  </div>
                )}

                <Button 
                  className="w-full" 
                  onClick={isScanning ? stopScanning : startScanning}
                  variant={isScanning ? 'outline' : 'default'}
                >
                  {isScanning ? (
                    <>
                      <CameraOff className="mr-2 h-4 w-4" />
                      Stop Scanning
                    </>
                  ) : (
                    <>
                      <Camera className="mr-2 h-4 w-4" />
                      Start Scanning
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="mt-6 text-center space-y-2">
          <Link to="/admin/dashboard" className="block text-sm text-primary hover:text-primary/80 font-medium transition-colors">
            View Dashboard →
          </Link>
          <Link to="/verify" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
            Manual ticket verification →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminScan;
