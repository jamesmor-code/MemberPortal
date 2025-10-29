import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, LogIn } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center justify-center mb-12">
            <div className="flex items-center">
              <Shield className="h-12 w-12 text-primary mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">FitLife Health Share</h1>
                <p className="text-sm text-muted-foreground">Member Portal</p>
              </div>
            </div>
          </div>

          {/* Login Card */}
          <Card className="border-border shadow-lg">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-foreground mb-2">Welcome Back</h2>
                <p className="text-muted-foreground">Sign in to access your member portal</p>
              </div>

              {/* Login Button */}
              <Button
                onClick={() => window.location.href = '/api/login'}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-base font-medium"
                data-testid="button-login"
              >
                <LogIn className="mr-2 h-5 w-5" />
                Sign In with Replit
              </Button>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Secure Access</span>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mr-3"></div>
                  <span>Access your digital membership cards</span>
                </div>
                <div className="flex items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mr-3"></div>
                  <span>Manage documents and profile information</span>
                </div>
                <div className="flex items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mr-3"></div>
                  <span>Track referrals and earnings</span>
                </div>
                <div className="flex items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mr-3"></div>
                  <span>Get support through live chat</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-xs text-muted-foreground">
              © 2025 FitLife Health Share. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Secure • Private • Encrypted
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Background */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-orange-600 to-accent relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        
        {/* Content Overlay */}
        <div className="relative z-10 flex flex-col justify-end p-12 text-white">
          <h2 className="text-4xl font-bold mb-4">
            Your Health Journey,<br />Simplified
          </h2>
          <p className="text-lg text-white/90 mb-6 max-w-md">
            Access all your membership benefits, manage your profile, and connect with support - all in one secure platform.
          </p>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-md">
            <div>
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-sm text-white/80">Support Access</div>
            </div>
            <div>
              <div className="text-3xl font-bold">100%</div>
              <div className="text-sm text-white/80">Secure</div>
            </div>
            <div>
              <div className="text-3xl font-bold">1K+</div>
              <div className="text-sm text-white/80">Members</div>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
}
