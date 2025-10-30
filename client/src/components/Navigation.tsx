import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Bell, 
  LogOut, 
  LayoutDashboard, 
  User, 
  FileText, 
  CreditCard, 
  Users, 
  MessageCircle,
  Settings,
  DollarSign
} from "lucide-react";

interface NavigationProps {
  children: React.ReactNode;
}

export default function Navigation({ children }: NavigationProps) {
  const { user } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/profile", icon: User, label: "Personal Info" },
    { href: "/account", icon: Settings, label: "Account" },
    { href: "/payments", icon: DollarSign, label: "Payments" },
    { href: "/family", icon: Users, label: "Family" },
    { href: "/documents", icon: FileText, label: "Documents" },
    { href: "/cards", icon: CreditCard, label: "Digital Cards" },
    { href: "/referrals", icon: Users, label: "Referrals" },
    { href: "/support", icon: MessageCircle, label: "Support Chat" },
  ];

  const isActive = (href: string) => {
    if (href === "/" && location === "/") return true;
    if (href !== "/" && location.startsWith(href)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex-shrink-0 flex items-center">
                <Shield className="h-8 w-8 text-primary mr-3" />
                <span className="text-xl font-bold text-foreground">MemberPortal</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs" style={{ backgroundColor: '#FF9103' }}>
                  3
                </Badge>
              </Button>
              <div className="flex items-center space-x-3">
                <div className="text-right hidden md:block">
                  <div className="text-sm font-medium text-foreground" data-testid="text-user-name">
                    {user?.firstName && user?.lastName 
                      ? `${user.firstName} ${user.lastName}`
                      : user?.email || 'Member'
                    }
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {user?.membershipLevel || 'Basic'} Member
                  </div>
                </div>
                <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FF9103' }}>
                  <span className="text-white text-sm font-medium">
                    {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'M'}
                    {user?.lastName?.charAt(0) || ''}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.location.href = '/api/logout'}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation (Desktop) and Main Content */}
      <div className="flex">
        {/* Desktop Sidebar - Hidden on Mobile */}
        <aside className="hidden md:block w-64 bg-card border-r border-border min-h-[calc(100vh-64px)]">
          <div className="p-6">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start ${
                        isActive(item.href)
                          ? 'text-primary bg-primary/10'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      }`}
                      data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Icon className="mr-3 h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
      </div>

      {/* Bottom Navigation (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`flex flex-col items-center justify-center h-14 min-w-[60px] ${
                    active
                      ? 'text-primary'
                      : 'text-muted-foreground'
                  }`}
                  data-testid={`nav-link-mobile-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className={`h-5 w-5 mb-1 ${active ? 'fill-primary/20' : ''}`} />
                  <span className="text-[10px] font-medium leading-none">{item.label.split(' ')[0]}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
