import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Download, Share } from 'lucide-react';

interface DigitalCardProps {
  title: string;
  subtitle: string;
  gradient: string;
  icon: React.ReactNode;
  cardData: Record<string, string>;
  type: 'membership' | 'drug_discount';
  logo?: string;
}

export default function DigitalCard({ 
  title, 
  subtitle, 
  gradient, 
  icon, 
  cardData, 
  type,
  logo 
}: DigitalCardProps) {
  const { toast } = useToast();

  const handleDownload = () => {
    // Create a canvas to generate card image
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 400;
    canvas.height = 250;

    // Create gradient background
    const gradientColors = gradient.includes('primary') 
      ? ['#3b82f6', '#1e40af'] 
      : ['#10b981', '#059669'];
    
    const canvasGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    canvasGradient.addColorStop(0, gradientColors[0]);
    canvasGradient.addColorStop(1, gradientColors[1]);
    
    ctx.fillStyle = canvasGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(title, 20, 40);
    
    ctx.font = '14px sans-serif';
    ctx.fillText(subtitle, 20, 60);

    // Add card data
    let yPos = 100;
    Object.entries(cardData).forEach(([key, value]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '12px sans-serif';
      ctx.fillText(key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()), 20, yPos);
      
      ctx.fillStyle = 'white';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(value, 20, yPos + 20);
      
      yPos += 40;
    });

    // Convert to blob and download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Downloaded",
          description: `${title} downloaded successfully`,
        });
      }
    });
  };

  const handleShare = async () => {
    const shareData = {
      title: title,
      text: `My ${title} - ${subtitle}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // Fallback to copy
        handleCopyInfo();
      }
    } else {
      handleCopyInfo();
    }
  };

  const handleCopyInfo = async () => {
    const cardInfo = Object.entries(cardData)
      .map(([key, value]) => `${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value}`)
      .join('\n');
    
    try {
      await navigator.clipboard.writeText(`${title}\n${subtitle}\n\n${cardInfo}`);
      toast({
        title: "Copied",
        description: "Card information copied to clipboard",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy card information",
        variant: "destructive",
      });
    }
  };

  return (
    <div className={`bg-gradient-to-br ${gradient} p-8 rounded-xl shadow-lg text-white`}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-start gap-4">
          {logo && (
            <img 
              src={logo} 
              alt="Company Logo" 
              className="h-12 w-12 object-contain bg-white/10 rounded-lg p-2"
              data-testid={`img-${type}-logo`}
            />
          )}
          <div>
            <h3 className="text-lg font-semibold mb-1" data-testid={`text-card-title-${type}`}>
              {title}
            </h3>
            <p className="text-white/80 text-sm">{subtitle}</p>
          </div>
        </div>
        {icon}
      </div>
      
      <div className="space-y-4">
        {Object.entries(cardData).map(([key, value]) => (
          <div key={key}>
            <p className="text-white/70 text-sm">
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
            </p>
            <p className="font-semibold text-lg" data-testid={`text-${type}-${key}`}>
              {value}
            </p>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/30">
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            className="text-white/80 hover:text-white hover:bg-white/10"
            data-testid={`button-download-${type}`}
          >
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="text-white/80 hover:text-white hover:bg-white/10"
            data-testid={`button-share-${type}`}
          >
            <Share className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}
