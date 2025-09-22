import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { PurchaseOrderForm } from '../../components';
import { showToast } from "../../services";
import { useApi, useBlockNavigation } from "../../hooks";
import { useEffect, useState } from "react";

export default function PurchaseOrderCreate() {

  const initialValues = { order_lines: [{ product_id: null, quantity: null, price_unit: null, container_qty: null, product_uom_id: null, container_qty_uom_id: null, uom_name: '', taxes_id: null }] };
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const apiService = useApi();
  const [data, setData] = useState(initialValues);
  const [blockNavigation, setBlockNavigation] = useState(true);

  useBlockNavigation(blockNavigation, data?.is_linked ? 'Are you sure you want to leave? If you exit now, the Purchase Order (PO) will not be created' : undefined);

  useEffect(() => {
    if (!blockNavigation) {
      navigate('/purchase-order');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [blockNavigation, navigate]);

  useEffect(() => {
    const fetchSalesOrder = async () => {
      const salesId = searchParams.get('sales');

      if (!salesId) return;

      try {
        let { sale_order } = await apiService.salesView(salesId);

        let products=(sale_order.products || []).filter(i => i.state !== 'linked').map(i=>({...i,container_qty:i.purchase_order_lines.length>0 ? i.purchase_order_lines[0]['remaining_quantity']:i.container_qty}));

        setData({
          sale_order_id:salesId,
          packing_id:sale_order.packing_id,
          payment_term_id:sale_order.payment_term_id,
          //currency_id:sale_order.pricelist_id,
          bank_id:sale_order.bank_id,
          is_linked: true,
          products:products,
          product_ids: products.map(x => ({...x,sale_order_line_id:x.id,id:x.product_id})),
           order_lines: products.map(i => ({
             ...i,
            // is_linked:true,
             //sales_linked:true,
             temp_container_qty:i.container_qty,
             temp_qty:i.quantity,
             temp_product_date:i.product_date,
             sale_order_lines: [{sale_order_line_id:i.id,allocated_quantity:i.container_qty}],
           }))

        });
      } catch (error) {
        setData({});
      }
    };

    fetchSalesOrder();
  }, [searchParams]);



  const handleSubmit = async (data) => {
    try {

      let { message } = await apiService.createPurchaseOrder(data);
      setBlockNavigation(false);
      showToast(message, 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  return (<>
    <div className="side-app">

      <div className="page-header">
        <div>
          <h1 className="page-title">Purchase Order</h1>
        </div>
        <div className="ms-auto pageheader-btn">
          <Link to='/purchase-order' className="back-btn">
            <i className="fa fa-reply" aria-hidden="true"></i> Back
          </Link>
        </div>
      </div>
      <div className="row row-sm">
        <div className="col-lg-12">
          <div className="card custom-card">
            <div className="card-body">
              <PurchaseOrderForm initialValue={data} handleSubmit={handleSubmit} />
            </div>
          </div>
        </div>
      </div>
    </div>

  </>)
}
