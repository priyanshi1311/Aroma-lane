import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { inr } from '../lib/api';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, Spinner } from '../components/ui';

export default function OrderPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${orderNumber}`).then((r) => setOrder(r.data.order));
  }, [orderNumber]);

  if (!order) return <Spinner label="Retrieving Order" />;

  return (
    <div className="container-pad max-w-2xl py-20 text-center">
      <Seo title={`Order ${order.orderNumber}`} />
      <div className="border border-[#0a0a0a] bg-white p-8 sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0a0a0a] text-white">
          <BrandDiamond className="h-3.5 w-3.5" />
        </div>
        <p className="eyebrow-label mt-6 justify-center text-[#666661]">Order Confirmed</p>
        <h1 className="mt-2 font-display text-5xl font-normal text-[#0a0a0a]">Thank You</h1>
        <p className="mt-3 text-sm text-[#666661]">
          <span className="font-mono font-medium text-[#0a0a0a]">{order.orderNumber}</span> · {inr(order.total)}
        </p>
        <span className="mt-3 inline-block border border-[#0a0a0a] px-3 py-1 text-[10px] uppercase tracking-[0.22em]">
          Status: {order.status}
        </span>

        <ul className="mt-8 divide-y divide-[#e3e3de] border-y border-[#e3e3de] text-left text-sm">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex justify-between gap-3 py-3">
              <span>{i.name} ({i.sizeLabel}) × {i.qty}</span>
              <span className="tabular-nums font-medium">{i.isSample ? 'Free' : inr(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>         

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/track">
            <Button variant="primary">Track Order</Button>
          </Link>
          <Link to="/collections/bestsellers">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
