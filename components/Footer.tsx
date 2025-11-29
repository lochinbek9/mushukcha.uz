import React from 'react';
import { Link } from 'react-router-dom';
import { Cat, Facebook, Instagram, Twitter, Send, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../services/i18n';

const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-gray-200 pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 group">
                <div className="bg-primary-500 p-2 rounded-xl text-white group-hover:bg-primary-600 transition-colors">
                  <Cat size={24} />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                  mushukcha.uz
                </span>
            </Link>
            <p className="text-gray-500 leading-relaxed text-sm">
              {t('footerDesc')}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-gray-900 font-bold mb-6">{t('quickLinks')}</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="text-gray-500 hover:text-primary-600 transition-colors">
                  {t('home')}
                </Link>
              </li>
              <li>
                <Link to="/adminpanel" className="text-gray-500 hover:text-primary-600 transition-colors">
                  {t('store')} / {t('adminPanel')}
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-500 hover:text-primary-600 transition-colors">
                  {t('aboutUs')}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-500 hover:text-primary-600 transition-colors">
                  {t('privacy')}
                </a>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="text-gray-900 font-bold mb-6">{t('contacts')}</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3 text-gray-500">
                <MapPin size={18} className="text-primary-500 shrink-0 mt-0.5" />
                <span>Toshkent sh, Yunusobod tumani</span>
              </li>
              <li className="flex items-center gap-3 text-gray-500">
                <Phone size={18} className="text-primary-500 shrink-0" />
                <span>+998 90 123 45 67</span>
              </li>
              <li className="flex items-center gap-3 text-gray-500">
                <Mail size={18} className="text-primary-500 shrink-0" />
                <span>info@mushukcha.uz</span>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-gray-900 font-bold mb-6">{t('followUs')}</h3>
            <div className="flex gap-4">
              <a 
                href="https://t.me/islomov_iqrorjon" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all duration-300"
              >
                <Send size={18} className="-ml-0.5" />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center hover:bg-pink-500 hover:text-white transition-all duration-300"
              >
                <Instagram size={18} />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-400 text-sm text-center md:text-left">
            &copy; {new Date().getFullYear()} mushukcha.uz. {t('rights')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;