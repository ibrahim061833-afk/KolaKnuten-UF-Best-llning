
// src/KolaKnuenOrderPage.jsx
// Enkel beställningssida för KolaKnuen UF
// Produkter: Alla 150 g, 120 kr/st

import React, { useState } from 'react';

const COMPANY_NAME = 'KolaKnuen UF';
const BUSINESS_EMAIL = 'bestallningar@kolaknuen.se';

const productsList = [
  { id: 1, name: 'Gräddkola (150 g)', price: 120, description: 'Klassisk, mjuk och krämig gräddkola.' },
  { id: 2, name: 'Lakritskola (150 g)', price: 120, description: 'Kola med djup lakritssmak för lakritsälskare.' },
  { id: 3, name: 'Chokladkola (150 g)', price: 120, description: 'Söt kola doppad i fyllig choklad.' },
  { id: 4, name: 'Havssaltkola (150 g)', price: 120, description: 'Perfekt balans mellan söt kola och havssalt.' },
];

export default function KolaKnuenOrderPage() {
  const [products] = useState(productsList);
  const [cart, setCart] = useState({});
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    note: '',
  });
  const [message, setMessage] = useState('');

  const flash = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const addToCart = (id) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    flash('Produkten lades till i kundvagnen.');
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      const updatedCart = { ...cart };
      delete updatedCart[id];
      setCart(updatedCart);
    } else {
      setCart({ ...cart, [id]: qty });
    }
  };

  const clearCart = () => setCart({});

  const total = Object.entries(cart).reduce((sum, [id, qty]) => {
    const product = products.find((p) => p.id === parseInt(id));
    return sum + (product ? product.price * qty : 0);
  }, 0);

  const formatCurrency = (n) => `${n} kr`;

  const buildOrderObject = () => ({
    company: COMPANY_NAME,
    customer,
    items: Object.entries(cart).map(([id, qty]) => {
      const product = products.find((p) => p.id === parseInt(id));
      return { id: product.id, name: product.name, price: product.price, qty };
    }),
    total,
    createdAt: new Date().toISOString(),
  });

  const placeOrderByMail = () => {
    if (!customer.name || !customer.email) {
      flash('Fyll i namn och e-post innan du skickar beställningen.');
      return;
    }
    if (Object.keys(cart).length === 0) {
      flash('Kundvagnen är tom.');
      return;
    }
    const order = buildOrderObject();
    const lines = [
      `Beställning från ${COMPANY_NAME}`,
      `Kund: ${customer.name}`,
      `E-post: ${customer.email}`,
      customer.phone ? `Telefon: ${customer.phone}` : '',
      customer.address ? `Adress: ${customer.address}` : '',
      '',
      '--- Artiklar ---',
      ...order.items.map((it) => `${it.qty} × ${it.name} — ${formatCurrency(it.price)} st`),
      '',
      `Total: ${formatCurrency(order.total)}`,
      customer.note ? `
Meddelande: ${customer.note}` : '',
    ];
    const subject = encodeURIComponent(`Beställning — ${COMPANY_NAME}`);
    const body = encodeURIComponent(lines.join('\n'));
    window.location.href = `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
  };

  const downloadOrderJSON = () => {
    if (Object.keys(cart).length === 0) {
      flash('Kundvagnen är tom.');
      return;
    }
    const order = buildOrderObject();
    const blob = new Blob([JSON.stringify(order, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bestallning_${new Date().toISOString().slice(0, 19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold">{COMPANY_NAME}</h1>
          <p className="text-gray-600 text-sm">E-post för beställningar: {BUSINESS_EMAIL}</p>
        </header>
        {message && <div className="mb-4 p-3 bg-green-100 border border-green-300 rounded-lg text-green-700">{message}</div>}
        <main className="grid md:grid-cols-3 gap-6">
          <section className="md:col-span-2">
            <h2 className="text-xl font-semibold mb-3">Produkter</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {products.map((p) => (
                <article key={p.id} className="bg-white p-4 rounded-2xl shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{p.name}</h3>
                      <p className="text-sm text-gray-600">{p.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{formatCurrency(p.price)}</div>
                      <button onClick={() => addToCart(p.id)} className="mt-2 px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-500 text-white text-sm">Lägg i kundvagn</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <aside className="bg-white p-4 rounded-2xl shadow-sm">
            <h2 className="text-lg font-semibold">Kundvagn</h2>
            {Object.keys(cart).length === 0 ? <p className="text-sm text-gray-600">Kundvagnen är tom.</p> :
              <div className="space-y-3 mt-3">
                {Object.entries(cart).map(([id, qty]) => {
                  const product = products.find((p) => p.id === parseInt(id));
                  return (<div key={id} className="flex justify-between items-center">
                    <div><div className="font-medium">{product.name}</div><div className="text-sm text-gray-500">{formatCurrency(product.price)} st</div></div>
                    <div className="flex items-center gap-2">
                      <input type="number" min="0" value={qty} onChange={(e) => updateQty(id, parseInt(e.target.value||0))} className="w-16 p-1 border rounded"/>
                      <div className="font-semibold">{formatCurrency(qty * product.price)}</div>
                    </div>
                  </div>);
                })}
                <div className="border-t pt-2 flex justify-between font-bold"><span>Total</span><span>{formatCurrency(total)}</span></div>
                <button onClick={clearCart} className="mt-2 px-3 py-2 bg-gray-200 rounded-xl w-full">Rensa kundvagn</button>
              </div>
            }
            <h3 className="text-lg font-semibold mt-6">Dina uppgifter</h3>
            <div className="space-y-2 mt-2">
              <input type="text" placeholder="Namn" value={customer.name} onChange={(e)=>setCustomer({...customer,name:e.target.value})} className="w-full p-2 border rounded"/>
              <input type="email" placeholder="E-post" value={customer.email} onChange={(e)=>setCustomer({...customer,email:e.target.value})} className="w-full p-2 border rounded"/>
              <input type="tel" placeholder="Telefonnummer" value={customer.phone} onChange={(e)=>setCustomer({...customer,phone:e.target.value})} className="w-full p-2 border rounded"/>
              <input type="text" placeholder="Adress" value={customer.address} onChange={(e)=>setCustomer({...customer,address:e.target.value})} className="w-full p-2 border rounded"/>
              <textarea placeholder="Meddelande (valfritt)" value={customer.note} onChange={(e)=>setCustomer({...customer,note:e.target.value})} className="w-full p-2 border rounded"/>
            </div>
            <div className="mt-4 space-y-2">
              <button onClick={placeOrderByMail} className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl">Skicka beställning via e-post</button>
              <button onClick={downloadOrderJSON} className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl">Ladda ner beställning (JSON)</button>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
