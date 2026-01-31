import { NavLink } from 'react-router-dom';
import { Home, FileText, Clipboard, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/work-orders', label: 'Work Orders', icon: Clipboard },
  { to: '/estimates', label: 'Estimates', icon: FileText },
  { to: '/reports/daily', label: 'Daily Report', icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-semibold text-gray-900">Marina Pro</h1>
        <p className="text-sm text-gray-500">Operational Intelligence</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-gray-700 hover:bg-gray-100'
              )
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          <div className="font-medium">Demo Mode</div>
          <div className="mt-1">Synthetic data loaded</div>
        </div>
      </div>
    </div>
  );
}
