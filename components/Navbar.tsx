import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Cat, LayoutDashboard, Store, Send, Globe } from 'lucide-react';
import { useLanguage, Language } from '../services/i18n';

const Navbar: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/adminpanel');
  const { language, setLanguage, t } = useLanguage();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-primary-500 p-2 rounded-xl text-white group-hover:bg-primary-600 transition-colors">
              <Cat size={24} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              mushukcha.uz
            </span>
          </Link>

          <div className="flex items-center gap-4">
             {/* Language Switcher */}
             <div className="relative hidden sm:block">
                <Globe size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="pl-8 pr-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none appearance-none cursor-pointer transition-colors text-gray-700 font-medium"
                >
                  <option value="uz">O'zbekcha</option>
                  <option value="uzc">Ўзбекча</option>
                  <option value="ru">Русский</option>
                  <option value="en">English</option>
                </select>
             </div>

             <a 
              href="https://t.me/islomov_iqrorjon" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 text-sm font-bold text-white bg-blue-500 hover:bg-blue-600 transition-colors px-4 py-2 rounded-full shadow-md hover:shadow-lg"
            >
              <Send size={16} />
              {t('postAd')}
            </a>

            {!isAdmin ? (
              <Link 
                to="/adminpanel" 
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors px-3 py-2 rounded-lg hover:bg-primary-50"
              >
                <LayoutDashboard size={18} />
                <span className="hidden sm:inline">{t('adminPanel')}</span>
              </Link>
            ) : (
               <Link 
                to="/" 
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors px-3 py-2 rounded-lg hover:bg-primary-50"
              >
                <Store size={18} />
                <span className="hidden sm:inline">{t('store')}</span>
              </Link>
            )}
            
            {/* Mobile language switcher - icon only if space is tight, but simple select works here too */}
             <div className="sm:hidden">
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="p-1 bg-transparent text-sm border-none focus:ring-0 text-gray-600 font-bold uppercase"
                >
                  <option value="uz">UZ</option>
                  <option value="uzc">ЎЗ</option>
                  <option value="ru">RU</option>
                  <option value="en">EN</option>
                </select>
             </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;