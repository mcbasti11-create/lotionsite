
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import { BookOpenIcon, SunIcon, MoonIcon, PlusIcon, SettingsIcon, ChevronDoubleLeftIcon, HomeIcon, CalendarDaysIcon, ChartBarIcon, TrashIcon, LogoutIcon, UsersIcon } from './icons';
import AddClassModal from './AddClassModal';

interface PrimarySidebarProps {
  onOpenSettings: () => void;
}

const NavItem: React.FC<{ to: string; children: React.ReactNode; label: string }> = ({ to, children, label }) => {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `w-full flex items-center space-x-3 px-3 py-2 text-left rounded-md text-sm font-medium transition-colors ${
                    isActive
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`
            }
        >
            {children}
            <span>{label}</span>
        </NavLink>
    );
};

const PrimarySidebar: React.FC<PrimarySidebarProps> = ({ onOpenSettings }) => {
  const { user, settings, classes, activeClassId, setActiveClassId, toggleTheme, togglePanel, logout } = useLotionContext();
  const [showAddClassModal, setShowAddClassModal] = useState(false);

  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    <>
      {showAddClassModal && <AddClassModal onClose={() => setShowAddClassModal(false)} />}
      <div className="w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-lg">
              {user.initials || 'L'}
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight truncate">{fullName || 'Lotion'}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Premium</p>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          <NavItem to="/home" label="Übersicht"><HomeIcon /></NavItem>
          <NavItem to="/calendar" label="Kalender"><CalendarDaysIcon /></NavItem>
          <NavItem to="/classbook" label="Klassenbuch"><UsersIcon /></NavItem>
          <NavItem to="/stats" label="Statistiken"><ChartBarIcon /></NavItem>
          <NavItem to="/trash" label="Papierkorb"><TrashIcon /></NavItem>
          
          <div className="flex justify-between items-center px-2 pt-4 pb-1">
            <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Fächer</h2>
            <button 
              onClick={() => setShowAddClassModal(true)}
              className="p-1 rounded text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              aria-label="Fach hinzufügen"
            >
                <PlusIcon className="w-4 h-4" />
            </button>
          </div>
          {classes.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveClassId(c.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-md text-sm font-medium transition-colors ${
                activeClassId === c.id
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <BookOpenIcon />
              <span>{c.name}</span>
            </button>
          ))}
        </nav>

        <div className="p-2 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Theme wechseln">
            {settings.theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
          <button onClick={onOpenSettings} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Einstellungen">
            <SettingsIcon />
          </button>
           <button onClick={logout} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Abmelden">
            <LogoutIcon />
          </button>
          <button onClick={() => togglePanel('primarySidebar')} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Seitenleiste einklappen">
            <ChevronDoubleLeftIcon />
          </button>
        </div>
      </div>
    </>
  );
};

export default PrimarySidebar;
