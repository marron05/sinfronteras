import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductModal } from './components/ProductModal';
import { CATALOG_PRODUCTS } from './data/catalog';
import { loadQuotes, saveQuotes } from './store/quotesStore';
import { DEFAULT_MOCKUP_TRANSFORM, getMockupSpecForProduct } from './data/mockups';
import {
  CatalogProduct,
  PageView,
  QuoteDraft,
  QuoteRecord,
  QuoteStatus,
  ServiceCategoryId,
} from './types';
import { AdminPanelView } from './views/AdminPanelView';
import { CatalogView } from './views/CatalogView';
import { HomeView } from './views/HomeView';
import { QuoteBuilderView } from './views/QuoteBuilderView';
import { WorkshopView } from './views/WorkshopView';

function buildDraftFromProduct(product: CatalogProduct): QuoteDraft {
  const spec = getMockupSpecForProduct(product.id);
  return {
    categoryId: product.categoryId,
    productId: product.id,
    material: product.materials[0],
    finish: product.finishes[0],
    width: product.dimensionConfig.defaultWidth,
    height: product.dimensionConfig.defaultHeight,
    quantity: product.dimensionConfig.mode === 'units_textile' ? 12 : 1,
    requiresInstallation: product.installAvailable,
    artworkPending: false,
    artworkFileName: '',
    artworkFileSize: '',
    artworkDataUrl: '',
    templateId: spec.templates[0]?.id || '',
    mockupTransform: { ...DEFAULT_MOCKUP_TRANSFORM },
    previewPng: '',
    technicalNotes: '',
    clientName: '',
    clientCompany: '',
    clientWhatsapp: '',
    clientEmail: '',
    clientNotes: '',
  };
}

export default function App() {
  const [activeView, setActiveView] = useState<PageView>('home');
  const [catalogCategory, setCatalogCategory] = useState<ServiceCategoryId | 'all'>('all');
  const [modalProduct, setModalProduct] = useState<CatalogProduct | null>(null);
  const [quoteDraft, setQuoteDraft] = useState<QuoteDraft>(() =>
    buildDraftFromProduct(CATALOG_PRODUCTS[0])
  );
  const [quoteSessionKey, setQuoteSessionKey] = useState(0);
  const [quotes, setQuotes] = useState<QuoteRecord[]>(() => loadQuotes());

  useEffect(() => {
    saveQuotes(quotes);
  }, [quotes]);

  const navigateTo = (view: PageView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryInCatalog = (categoryId: ServiceCategoryId) => {
    setCatalogCategory(categoryId);
    navigateTo('catalog');
  };

  const handleStartQuoteWithCategory = (categoryId: ServiceCategoryId) => {
    const prod =
      CATALOG_PRODUCTS.find((p) => p.categoryId === categoryId) || CATALOG_PRODUCTS[0];
    setQuoteDraft(buildDraftFromProduct(prod));
    setQuoteSessionKey((k) => k + 1);
    navigateTo('quote');
  };

  const handleStartQuoteWithProduct = (product: CatalogProduct) => {
    setModalProduct(null);
    setQuoteDraft(buildDraftFromProduct(product));
    setQuoteSessionKey((k) => k + 1);
    navigateTo('quote');
  };

  const handleSaveQuote = (newQuote: QuoteRecord) => {
    setQuotes((prev) => [newQuote, ...prev]);
  };

  const handleUpdateStatus = (quoteId: string, status: QuoteStatus) => {
    const now = new Date().toISOString();
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.id !== quoteId || q.status === status) return q;
        return {
          ...q,
          status,
          history: [
            ...q.history,
            { status, timestamp: now, note: `Estado actualizado en panel de taller` },
          ],
        };
      })
    );
  };

  const handleUpdateInternalNotes = (quoteId: string, internalNotes: string) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, internalNotes } : q))
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#0A0A0A]">
      <Header
        activeView={activeView}
        onNavigate={navigateTo}
        quotesCount={quotes.length}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={navigateTo}
            onSelectCategoryInCatalog={handleSelectCategoryInCatalog}
            onStartQuoteWithCategory={handleStartQuoteWithCategory}
            onOpenProductModal={(prod) => setModalProduct(prod)}
          />
        )}

        {activeView === 'catalog' && (
          <CatalogView
            selectedCategory={catalogCategory}
            onSelectCategory={setCatalogCategory}
            onOpenProductModal={(prod) => setModalProduct(prod)}
            onStartQuoteProduct={handleStartQuoteWithProduct}
            onGoToQuoteBlank={() => navigateTo('quote')}
          />
        )}

        {activeView === 'quote' && (
          <QuoteBuilderView
            key={quoteSessionKey}
            initialDraft={quoteDraft}
            onSaveQuote={handleSaveQuote}
            onNavigate={navigateTo}
          />
        )}

        {activeView === 'workshop' && <WorkshopView onNavigate={navigateTo} />}

        {activeView === 'admin' && (
          <AdminPanelView
            quotes={quotes}
            onUpdateStatus={handleUpdateStatus}
            onUpdateInternalNotes={handleUpdateInternalNotes}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} />

      <ProductModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onStartQuote={handleStartQuoteWithProduct}
      />
    </div>
  );
}
