import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCatById } from '../services/catService';
import { Cat } from '../types';
import { ArrowLeft, Phone, ShieldCheck, Copy, Check, MapPin } from 'lucide-react';
import { useLanguage } from '../services/i18n';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS' }).format(price);
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [cat, setCat] = useState<Cat | undefined>();
  const [copied, setCopied] = useState(false);
  const [activeImage, setActiveImage] = useState<string>('');
  const { t } = useLanguage();

  useEffect(() => {
    if (id) {
      const foundCat = getCatById(id);
      setCat(foundCat);
      if (foundCat) {
        setActiveImage(foundCat.image);
      }
    }
  }, [id]);

  const handleCopyPhone = () => {
    if (cat?.phoneNumber) {
      navigator.clipboard.writeText(cat.phoneNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!cat) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">{t('notFound')}</h2>
          <Link to="/" className="text-primary-600 hover:underline mt-4 inline-block">{t('back')}</Link>
        </div>
      </div>
    );
  }

  const allImages = [cat.image, ...(cat.additionalImages || [])];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-8 transition-colors">
          <ArrowLeft size={20} /> {t('back')}
        </Link>

        <div className="bg-white rounded-3xl shadow-lg overflow-hidden lg:grid lg:grid-cols-2 gap-0">
          <div className="bg-gray-100 p-4 flex flex-col gap-4">
            {/* Main Image */}
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white shadow-sm">
              <img 
                src={activeImage} 
                alt={cat.name} 
                className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/800/800?grayscale'; }}
              />
            </div>
            
            {/* Gallery */}
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {allImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(img)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      activeImage === img ? 'border-primary-500 ring-2 ring-primary-100' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img 
                      src={img} 
                      alt={`${cat.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-8 lg:p-12 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-4">
               <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                 <ShieldCheck size={14} /> {t('healthy')}
               </span>
               <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold">
                 {t('new')}
               </span>
               {cat.region && (
                 <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                   <MapPin size={14} /> {cat.region}{cat.district ? `, ${cat.district}` : ''}
                 </span>
               )}
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{cat.name}</h1>
            
            <p className="text-gray-600 text-lg leading-relaxed mb-8">
              {cat.description}
            </p>

            <div className="flex items-end gap-4 mb-8">
              <div>
                <p className="text-sm text-gray-500 mb-1">{t('price')}</p>
                <p className="text-3xl font-bold text-primary-600">{formatPrice(cat.price)}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('contactSeller')}</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <a 
                  href={`tel:${cat.phoneNumber.replace(/\s/g, '')}`}
                  className="flex-1 bg-primary-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/30 flex items-center justify-center gap-3"
                >
                  <Phone className="fill-current" size={20} />
                  {t('call')}
                </a>
                <button 
                  onClick={handleCopyPhone}
                  className="sm:w-auto w-full bg-white border border-gray-200 text-gray-700 py-4 px-6 rounded-xl font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  {copied ? <Check size={20} className="text-green-500" /> : <Copy size={20} />}
                  {copied ? t('copied') : t('copyNumber')}
                </button>
              </div>
              <div className="mt-4 text-center">
                 <p className="text-xl font-mono font-bold text-gray-800">{cat.phoneNumber}</p>
                 <p className="text-xs text-gray-400 mt-1">{t('sayHello')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;