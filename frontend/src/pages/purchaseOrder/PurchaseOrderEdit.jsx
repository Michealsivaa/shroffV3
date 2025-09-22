import { Link, useNavigate, useParams } from "react-router-dom";
import { PurchaseOrderForm } from '../../components';
import { showToast } from "../../services";
import { useEffect, useState } from "react";
import { useApi, useBlockNavigation } from "../../hooks";

export default function PurchaseOrderEdit() {

  const { id } = useParams();
  const [data, setData] = useState({});
  const navigate = useNavigate();
  const apiService = useApi();

  const [blockNavigation, setBlockNavigation] = useState(true);

  useBlockNavigation(blockNavigation);

  useEffect(() => {
    if (!blockNavigation) {
      navigate('/purchase-order');
    }
  }, [blockNavigation, navigate]);

  useEffect(() => {
    (async () => {
      try {
        let { order = {} } = await apiService.viewPurchaseOrder(id);
         
        setData({
          ...order,
          product_ids:order.is_linked?(order?.product_ids || []).length===0?null:order.product_ids:null,
         // product_ids:null,
          order_lines: (order.order_lines || []).map(i => ({
            ...i,
            temp_container_qty:i.container_qty,
            temp_product_date:order.is_linked?(order?.product_ids || []).find(x=>x.id===i.product_id)?.product_date || null:null,
            sales_linked: (i?.sale_order_lines || []).some(x =>
              (order.product_ids || []).some(y => y.sale_order_line_id === x.sale_order_line_id)
            ),
            sale_order_lines: (i.sale_order_lines || []).map(x => ({ ...x, tagged: true })),
          })),
        });
      } catch (error) {
        setData({});
      }
    })();
  }, [id]);

  const handleSubmit = async (data) => {
    try {

      let { message } = await apiService.editPurchaseOrder(data, id);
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
          <h1 className="page-title">Purchase Order - {data.name}</h1>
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
            <span className="fw-bold">Created Date : {data.date_order}</span>
              <PurchaseOrderForm initialValue={data} handleSubmit={handleSubmit} isEdit={true} />
            </div>
          </div>
        </div>
      </div>
    </div>

  </>)
}
