"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, QrCode as QrCodeIcon } from "lucide-react";
import { toast } from "sonner";

interface QRCodeGeneratorProps {
  data: any;
  title?: string;
  size?: number;
  className?: string;
}

export function QRCodeGenerator({ data, title, size = 200, className }: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qrData = typeof data === 'string' ? data : JSON.stringify(data);

  useEffect(() => {
    generateQRCode();
  }, [qrData, size]);

  const generateQRCode = async () => {
    if (!canvasRef.current) return;

    try {
      await QRCode.toCanvas(canvasRef.current, qrData, {
        width: size,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Gagal membuat QR code');
    }
  };

  const downloadQRCode = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const link = window.document.createElement('a');
    link.download = `qrcode-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
    toast.success('QR code berhasil diunduh');
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCodeIcon className="h-5 w-5" />
          {title || 'QR Code'}
        </CardTitle>
        <CardDescription>
          Scan QR code untuk verifikasi cepat
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <div className="p-4 bg-white rounded-lg border">
          <canvas ref={canvasRef} />
        </div>
        <Button onClick={downloadQRCode} variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Unduh QR Code
        </Button>
      </CardContent>
    </Card>
  );
}
