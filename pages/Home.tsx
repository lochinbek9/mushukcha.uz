import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCats } from '../services/catService';
import { Cat, UZB_REGIONS } from '../types';
import { ArrowRight, Tag, Search, MapPin, X, Star } from 'lucide-react';
import { useLanguage } from '../services/i18n';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS' }).format(price);
};

const Home: React.FC = () => {
  const [cats, setCats] = useState<Cat[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useLanguage();
  
  // Filter States
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    setCats(getCats());
  }, []);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedRegion('');
    setSelectedDistrict('');
    setMinPrice('');
    setMaxPrice('');
  };

  const latestCat = cats.length > 0 ? cats[0] : null;

  const filteredCats = cats.filter(cat => {
    const matchesName = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = !selectedRegion || cat.region === selectedRegion;
    const matchesDistrict = !selectedDistrict || cat.district === selectedDistrict;
    
    const price = cat.price;
    const matchesMinPrice = !minPrice || price >= Number(minPrice);
    const matchesMaxPrice = !maxPrice || price <= Number(maxPrice);

    return matchesName && matchesRegion && matchesDistrict && matchesMinPrice && matchesMaxPrice;
  });

  // If no filters are applied, remove the latest cat from the grid to avoid duplication with the Hero.
  // If filters ARE applied, show everything that matches, even if it's the hero cat (as the user is searching).
  const isFiltering = searchTerm || selectedRegion || selectedDistrict || minPrice || maxPrice;
  const displayCats = isFiltering 
    ? filteredCats 
    : filteredCats.filter(c => !latestCat || c.id !== latestCat.id);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Hero Section */}
      <div className="bg-white border-b border-gray-100">
        {latestCat && !isFiltering ? (
          <Link to={`/product/${latestCat.id}`} className="block relative w-full h-[500px] sm:h-[600px] overflow-hidden group">
            <div className="absolute inset-0 bg-gray-900">
               <img 
                 src={latestCat.image} 
                 alt={latestCat.name} 
                 className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                 onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://picsum.photos/1200/600?grayscale';
                 }}
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            </div>
            
            <div className="absolute inset-0 flex items-end">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-12 sm:pb-20">
                 <div className="animate-in slide-in-from-bottom-8 duration-700 fade-in">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-600 text-white text-sm font-bold mb-4 shadow-lg shadow-primary-600/30">
                       <Star size={14} className="fill-current" /> {t('latestArrival')}
                    </span>
                    <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-4 drop-shadow-sm">
                      {latestCat.name}
                    </h1>
                    <p className="text-lg text-gray-200 max-w-xl mb-6 line-clamp-2">
                      {latestCat.description}
                    </p>
                    <div className="flex items-center gap-6">
                       <span className="text-3xl font-bold text-white">
                         {formatPrice(latestCat.price)}
                       </span>
                       <span className="bg-white text-gray-900 px-6 py-3 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors flex items-center gap-2">
                         {t('view')} <ArrowRight size={18} />
                       </span>
                    </div>
                    {latestCat.region && (
                      <div className="mt-6 flex items-center gap-2 text-gray-300 text-sm">
                         <MapPin size={16} /> {latestCat.region}{latestCat.district ? `, ${latestCat.district}` : ''}
                      </div>
                    )}
                 </div>
              </div>
            </div>
          </Link>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
            <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
              {t('heroTitle')}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
              {t('heroSubtitle')}
            </p>
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Search and Filters Header */}
        <div className="flex flex-col gap-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Tag className="text-primary-500" />
              {t('catsOnSale')}
              <span className="text-sm font-normal text-gray-500 ml-2 bg-white px-3 py-1 rounded-full border border-gray-200">
                {displayCats.length} {t('adCount')}
              </span>
            </h2>
          </div>

          {/* Always Visible Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
             <div className="flex flex-col gap-4">
                {/* Search Bar Row */}
                <div className="relative w-full">
                  <input
                    type="text"
                    placeholder={t('searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                  <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
                </div>

                {/* Filters Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {/* Region Filter */}
                    <div>
                      <select
                        value={selectedRegion}
                        onChange={(e) => {
                          setSelectedRegion(e.target.value);
                          setSelectedDistrict('');
                        }}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-sm bg-gray-50"
                      >
                        <option value="">{t('region')}: {t('all')}</option>
                        {Object.keys(UZB_REGIONS).map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>

                    {/* District Filter */}
                    <div>
                      <select
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                        disabled={!selectedRegion}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none disabled:bg-gray-100 disabled:text-gray-400 text-sm bg-gray-50"
                      >
                        <option value="">{t('district')}: {t('all')}</option>
                        {selectedRegion && UZB_REGIONS[selectedRegion]?.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    {/* Min Price */}
                    <div>
                      <input
                        type="number"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder={t('minPrice')}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-sm bg-gray-50"
                      />
                    </div>

                    {/* Max Price */}
                    <div>
                      <input
                        type="number"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder={t('maxPrice')}
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-sm bg-gray-50"
                      />
                    </div>

                    {/* Clear Button */}
                     <button 
                      onClick={clearFilters}
                      className="w-full px-3 py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <X size={14} /> {t('clearFilters')}
                    </button>
                </div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayCats.map((cat) => (
            <Link 
              key={cat.id} 
              to={`/product/${cat.id}`}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-gray-100 relative">
                <img 
                  src={cat.image} 
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://picsum.photos/800/600?grayscale';
                  }}
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-900 shadow-sm">
                  {t('new')}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </h3>
                
                {cat.region && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
                    <MapPin size={12} />
                    <span className="truncate">{cat.region}{cat.district ? `, ${cat.district}` : ''}</span>
                  </div>
                )}

                <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">
                  {cat.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                  <span className="text-lg font-bold text-primary-600">
                    {formatPrice(cat.price)}
                  </span>
                  <span className="flex items-center gap-1 text-sm font-medium text-gray-900 group-hover:translate-x-1 transition-transform">
                    {t('view')} <ArrowRight size={16} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {displayCats.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">
              {searchTerm || selectedRegion ? t('notFound') : t('noResults')}
            </p>
            {(searchTerm || selectedRegion) && (
              <button onClick={clearFilters} className="text-primary-600 hover:underline mt-2 text-sm font-medium">
                {t('clearFilters')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;