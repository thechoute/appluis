
import React, { useState, useRef } from 'react';
import { Plus, Trash2, Download, Share2, Printer, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import { InvoiceData, InvoiceItem } from './types';
import InvoicePreview from './components/InvoicePreview';
import { generatePDF } from './services/pdfService';

const INITIAL_DATA: InvoiceData = {
  invoiceNo: '00879',
  date: new Date().toLocaleDateString('es-DO'),
  clientName: '',
  items: [
    { id: '1', description: '', price: 0, quantity: 1 }
  ],
  shippingCost: 0,
  businessInfo: {
    name: 'TINTAS L.V',
    phone: '829 216-1629',
    email: 'luismiguelveraz@gmail.com',
    address: 'Santo Domingo Norte, Villa Mella,',
    subAddress: 'Calle Pumar, No. 29.'
  }
};

export default function App() {
  const [invoice, setInvoice] = useState<InvoiceData>(INITIAL_DATA);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      price: 0,
      quantity: 1
    };
    setInvoice(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id: string) => {
    if (invoice.items.length === 1) return;
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleAction = async (type: 'download' | 'share') => {
    if (!previewRef.current) return;
    setIsGenerating(true);
    try {
      const fileName = `Factura_${invoice.invoiceNo}_${invoice.clientName.replace(/\s+/g, '_')}.pdf`;
      
      if (type === 'share' && navigator.share) {
        const blob = await generatePDF(previewRef.current, fileName, true);
        if (blob instanceof Blob) {
          const file = new File([blob], fileName, { type: 'application/pdf' });
          await navigator.share({
            files: [file],
            title: 'Factura TINTAS L.V',
            text: `Aquí tienes la factura No. ${invoice.invoiceNo}`
          });
          triggerSuccess();
        }
      } else {
        await generatePDF(previewRef.current, fileName);
        triggerSuccess();
      }
    } catch (err) {
      console.error(err);
      alert('Hubo un problema al procesar el archivo. Inténtalo de nuevo.');
    } finally {
      setIsGenerating(false);
    }
  };

  const triggerSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] pb-32">
      {/* Header Estilo Android */}
      <header className="bg-[#00B0F0] text-white p-4 sticky top-0 z-20 android-shadow no-print flex justify-between items-center">
        <div className="flex items-center gap-3">
          <FileText size={24} />
          <h1 className="font-bold text-lg tracking-tight">TINTAS L.V</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <Printer size={22} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Formulario de Datos */}
        <section className="bg-white rounded-2xl p-5 android-shadow no-print space-y-4">
          <div className="flex items-center gap-2 text-[#00B0F0] mb-2 font-bold uppercase text-xs tracking-wider">
            <CheckCircle2 size={16} />
            Información de la Factura
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">No. Factura</label>
              <input 
                type="text" 
                value={invoice.invoiceNo}
                onChange={e => setInvoice(prev => ({ ...prev, invoiceNo: e.target.value }))}
                className="w-full bg-gray-50 border-none p-3 rounded-xl focus:ring-2 focus:ring-[#00B0F0] outline-none font-bold text-gray-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Fecha</label>
              <input 
                type="text" 
                value={invoice.date}
                onChange={e => setInvoice(prev => ({ ...prev, date: e.target.value }))}
                className="w-full bg-gray-50 border-none p-3 rounded-xl focus:ring-2 focus:ring-[#00B0F0] outline-none font-bold text-gray-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Nombre del Cliente</label>
            <input 
              type="text" 
              placeholder="Ej. Juan Pérez"
              value={invoice.clientName}
              onChange={e => setInvoice(prev => ({ ...prev, clientName: e.target.value }))}
              className="w-full bg-gray-50 border-none p-4 rounded-xl focus:ring-2 focus:ring-[#00B0F0] outline-none font-bold text-lg text-gray-800"
            />
          </div>
        </section>

        {/* Listado de Productos */}
        <section className="bg-white rounded-2xl p-5 android-shadow no-print space-y-4">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2 text-[#00B0F0] font-bold uppercase text-xs tracking-wider">
              <Plus size={16} />
              Productos / Servicios
            </div>
            <button 
              onClick={addItem}
              className="bg-[#00B0F0] text-white p-2 rounded-full shadow-lg active:scale-90 transition-transform"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-3">
            {invoice.items.map((item) => (
              <div key={item.id} className="relative bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col gap-3">
                <input 
                  placeholder="Descripción del producto"
                  value={item.description}
                  onChange={e => updateItem(item.id, 'description', e.target.value)}
                  className="bg-transparent border-b border-gray-200 py-1 outline-none font-semibold text-gray-800"
                />
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-[9px] text-gray-400 uppercase">Precio</label>
                    <input 
                      type="number"
                      value={item.price || ''}
                      onChange={e => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                      className="w-full bg-transparent font-bold text-[#00B0F0]"
                    />
                  </div>
                  <div className="w-20">
                    <label className="text-[9px] text-gray-400 uppercase">Cant.</label>
                    <input 
                      type="number"
                      value={item.quantity || ''}
                      onChange={e => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                      className="w-full bg-transparent font-bold text-center"
                    />
                  </div>
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="self-end p-2 text-red-400 active:text-red-600"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-2xl flex items-center gap-4">
             <div className="flex-1">
               <label className="text-[10px] font-bold text-blue-400 uppercase">Costo de Envío (Opcional)</label>
               <input 
                 type="number"
                 placeholder="0.00"
                 value={invoice.shippingCost || ''}
                 onChange={e => setInvoice(prev => ({ ...prev, shippingCost: parseFloat(e.target.value) || 0 }))}
                 className="w-full bg-transparent outline-none font-bold text-blue-700 text-lg"
               />
             </div>
          </div>
        </section>

        {/* Vista Previa Visual */}
        <div className="no-print opacity-50 text-center text-xs font-bold text-gray-400 py-4 uppercase tracking-widest">
          Vista Previa Documento
        </div>
        <div className="print-container overflow-hidden rounded-lg">
          <InvoicePreview data={invoice} ref={previewRef} />
        </div>
      </main>

      {/* Floating Action Bar (Android Style) */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-lg border-t border-gray-100 flex gap-4 no-print safe-area-bottom z-30">
        <button 
          onClick={() => handleAction('share')}
          disabled={isGenerating}
          className="flex-[2] flex items-center justify-center gap-3 py-4 bg-[#25D366] text-white rounded-2xl font-bold shadow-xl active:scale-95 transition-all disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="animate-spin" /> : <Share2 size={22} />}
          {isGenerating ? 'PROCESANDO...' : 'ENVIAR / COMPARTIR'}
        </button>
        
        <button 
          onClick={() => handleAction('download')}
          disabled={isGenerating}
          className="flex-1 flex items-center justify-center bg-gray-800 text-white rounded-2xl shadow-xl active:scale-95 transition-all disabled:opacity-50"
        >
          <Download size={22} />
        </button>
      </div>

      {/* Notificación de éxito */}
      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full text-sm font-bold shadow-2xl z-50 animate-bounce">
          ¡Documento generado con éxito! ✅
        </div>
      )}
    </div>
  );
}
